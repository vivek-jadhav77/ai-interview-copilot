import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { Interview } from '../models/Interview';
import { ConversationSession } from '../models/ConversationSession';
import { Resume } from '../models/Resume';
import { JobDescription } from '../models/JobDescription';
import { Question } from '../models/Question';
import { Answer } from '../models/Answer';
import { Feedback } from '../models/Feedback';
import { Report } from '../models/Report';
import { User } from '../models/User';
import { AppError, AIServiceUnavailableError } from '../middlewares/error';
import { sendSuccess, sendCreated } from '../utils/response';
import {
  buildInterviewSystemPrompt,
  generateFirstQuestion,
  generateNextQuestion,
  generateAnswerFeedback,
  generateInterviewReport,
  buildResumeContext,
} from '../services/ai.service';

// POST /api/interviews — create interview + session, return first question
export const createInterview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      title, type, mode, difficulty,
      resumeId, jobDescriptionId,
      companyPreset = 'generic',
      totalQuestions = 8,
    } = req.body;

    const userId = req.user?.userId;

    // Fetch context documents
    const [resume, jobDesc, previousInterviews] = await Promise.all([
      resumeId ? Resume.findOne({ _id: resumeId, userId }) : null,
      jobDescriptionId ? JobDescription.findOne({ _id: jobDescriptionId, userId }) : null,
      Interview.find({ userId, status: 'completed' }).sort({ completedAt: -1 }).limit(3),
    ]);

    // Build context strings
    const resumeContext = resume ? buildResumeContext(resume.parsedData) : '';
    const jdContext = jobDesc ? jobDesc.rawText.slice(0, 2000) : '';

    // Build previous performance summary
    let previousPerformanceSummary = '';
    if (previousInterviews.length > 0) {
      const avgScore = Math.round(
        previousInterviews.reduce((s, i) => s + (i.overallScore || 0), 0) / previousInterviews.length
      );
      previousPerformanceSummary = `Average score from last ${previousInterviews.length} interviews: ${avgScore}/100. Types: ${previousInterviews.map(i => i.type).join(', ')}.`;
    }

    // Create interview
    const interview = await Interview.create({
      userId,
      resumeId: resume?._id,
      jobDescriptionId: jobDesc?._id,
      title: title || `${type} Interview — ${difficulty}`,
      type,
      mode,
      difficulty,
      status: 'in-progress',
      totalQuestions,
      startedAt: new Date(),
    });

    // Build system prompt
    const systemPrompt = buildInterviewSystemPrompt({
      interviewType: type,
      difficulty,
      companyPreset,
      resumeContext,
      jdContext,
      totalQuestions,
      previousPerformanceSummary: previousPerformanceSummary || undefined,
    });

    // Get first question from AI — if this fails we delete the interview and inform the user
    let firstQuestionText: string;
    try {
      firstQuestionText = await generateFirstQuestion({ systemPrompt, interviewType: type, difficulty });
    } catch (aiErr: any) {
      // Clean up the partially-created interview so it does not leave orphaned records
      await Interview.findByIdAndDelete(interview._id);
      return next(
        new AIServiceUnavailableError(
          'AI service is temporarily unavailable. Could not start the interview. Please try again in a moment.'
        )
      );
    }

    // Save first question
    const firstQuestion = await Question.create({
      interviewId: interview._id,
      userId,
      text: firstQuestionText,
      type,
      difficulty,
      topic: type,
      order: 0,
    });

    // Create conversation session
    const session = await ConversationSession.create({
      interviewId: interview._id,
      userId,
      companyPreset,
      systemPrompt,
      messages: [{ role: 'interviewer', content: firstQuestionText, questionId: firstQuestion._id, timestamp: new Date() }],
      currentQuestionIndex: 0,
      totalQuestionsPlanned: totalQuestions,
      resumeContext,
      jdContext,
      previousPerformanceSummary: previousPerformanceSummary || undefined,
    });

    await Interview.findByIdAndUpdate(interview._id, { totalQuestions: session.totalQuestionsPlanned });

    return sendCreated(res, {
      interview,
      session: { _id: session._id, currentQuestionIndex: 0, totalQuestionsPlanned: totalQuestions },
      currentQuestion: { _id: firstQuestion._id, text: firstQuestionText, order: 0 },
    }, 'Interview started');
  } catch (error) {
    next(error);
  }
};

// POST /api/interviews/:id/answer — submit answer, get feedback + next question
export const submitAnswer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { questionId, textAnswer, voiceTranscript, timeTaken = 0 } = req.body;
    const interviewId = req.params.id;
    const userId = req.user?.userId;

    // Validate interview belongs to user
    const interview = await Interview.findOne({ _id: interviewId, userId, status: 'in-progress' });
    if (!interview) return next(new AppError('Active interview not found', 404));

    const question = await Question.findOne({ _id: questionId, interviewId });
    if (!question) return next(new AppError('Question not found', 404));

    // Detect skip: neither text nor voice was provided
    const isSkipped = !textAnswer?.trim() && !voiceTranscript?.trim();
    // Use a non-empty placeholder when skipped so ConversationSession.content validation passes
    const answerText = isSkipped
      ? '[Skipped by candidate]'
      : (textAnswer || voiceTranscript || '');

    // Save answer
    const answer = await Answer.create({
      questionId,
      interviewId,
      userId,
      textAnswer,
      voiceTranscript,
      answerType: textAnswer && voiceTranscript ? 'both' : voiceTranscript ? 'voice' : 'text',
      timeTaken,
      wordCount: isSkipped ? 0 : answerText.split(/\s+/).filter(Boolean).length,
      isSkipped,
    });

    // Get session
    const session = await ConversationSession.findOne({ interviewId });
    if (!session) return next(new AppError('Session not found', 404));

    // Generate AI feedback — skip Gemini call when the candidate skipped the question
    const resumeData = session.resumeContext;
    let feedbackData;
    if (isSkipped) {
      feedbackData = {
        scores: { overall: 0, technical: 0, communication: 0, confidence: 0, completeness: 0, grammar: 0 },
        missingPoints: ['Question was skipped.'],
        idealAnswer: 'N/A — question was skipped.',
        improvements: ['Attempt every question to get accurate feedback.'],
        followUpQuestions: [],
        grammarIssues: [],
        positivePoints: [],
        overallFeedback: 'This question was skipped by the candidate.',
        shouldAskFollowUp: false,
      };
    } else {
      feedbackData = await generateAnswerFeedback({
        question: question.text,
        answer: answerText,
        interviewType: interview.type,
        difficulty: interview.difficulty,
        resumeContext: resumeData,
      });
    }

    // Save feedback
    const feedback = await Feedback.create({
      answerId: answer._id,
      questionId,
      interviewId,
      userId,
      scores: feedbackData.scores,
      missingPoints: feedbackData.missingPoints,
      idealAnswer: feedbackData.idealAnswer,
      improvements: feedbackData.improvements,
      followUpQuestions: feedbackData.followUpQuestions,
      grammarIssues: feedbackData.grammarIssues,
      positivePoints: feedbackData.positivePoints,
      overallFeedback: feedbackData.overallFeedback,
    });

    // Add answer to conversation history
    session.messages.push({ role: 'candidate', content: answerText, timestamp: new Date() });
    session.currentQuestionIndex += 1;

    await Interview.findByIdAndUpdate(interviewId, { $inc: { answeredQuestions: 1 } });

    // Check if interview is complete
    const isLastQuestion = session.currentQuestionIndex >= session.totalQuestionsPlanned;

    let nextQuestion = null;
    let isComplete = false;

    if (isLastQuestion) {
      // Complete the interview
      isComplete = true;
      session.isComplete = true;
      await session.save();

      // Update interview status + update streak
      await Interview.findByIdAndUpdate(interviewId, {
        status: 'completed',
        completedAt: new Date(),
        duration: timeTaken,
      });
      await User.findByIdAndUpdate(userId, { $inc: { totalInterviews: 1 } });

    } else {
      // Generate next question with full conversation history
      const nextQuestionText = await generateNextQuestion({
        systemPrompt: session.systemPrompt,
        conversationHistory: session.messages.map(m => ({ role: m.role, content: m.content })),
        questionIndex: session.currentQuestionIndex,
        totalQuestions: session.totalQuestionsPlanned,
      });

      // Check if AI signaled completion
      if (nextQuestionText.includes('[INTERVIEW_COMPLETE]')) {
        isComplete = true;
        session.isComplete = true;
        await session.save();
        await Interview.findByIdAndUpdate(interviewId, {
          status: 'completed',
          completedAt: new Date(),
        });
        await User.findByIdAndUpdate(userId, { $inc: { totalInterviews: 1 } });
      } else {
        // Save next question
        const savedNextQ = await Question.create({
          interviewId,
          userId,
          text: nextQuestionText,
          type: interview.type,
          difficulty: interview.difficulty,
          topic: interview.type,
          order: session.currentQuestionIndex,
        });

        session.messages.push({ role: 'interviewer', content: nextQuestionText, questionId: savedNextQ._id, timestamp: new Date() });
        await session.save();

        nextQuestion = { _id: savedNextQ._id, text: nextQuestionText, order: session.currentQuestionIndex };
      }
    }

    if (!isComplete) {
      await session.save();
    }

    return sendSuccess(res, {
      answer,
      feedback,
      nextQuestion,
      isComplete,
      progress: {
        current: session.currentQuestionIndex,
        total: session.totalQuestionsPlanned,
      },
    }, isComplete ? 'Interview completed!' : 'Answer submitted');
  } catch (error) {
    next(error);
  }
};

// GET /api/interviews
export const getInterviews = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 10, status, type, search } = req.query;
    const query: any = { userId: req.user?.userId };

    if (status) query.status = status;
    if (type) query.type = type;
    if (search) query.title = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const [interviews, total] = await Promise.all([
      Interview.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Interview.countDocuments(query),
    ]);

    return sendSuccess(res, { interviews }, 'Interviews fetched', 200, {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (error) { next(error); }
};

// GET /api/interviews/:id
export const getInterview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const interview = await Interview.findOne({ _id: req.params.id, userId: req.user?.userId })
      .populate('resumeId', 'fileName parsedData')
      .populate('jobDescriptionId', 'title company parsedData');
    if (!interview) return next(new AppError('Interview not found', 404));

    const questions = await Question.find({ interviewId: req.params.id }).sort({ order: 1 });
    const answers = await Answer.find({ interviewId: req.params.id });
    const feedbacks = await Feedback.find({ interviewId: req.params.id });

    return sendSuccess(res, { interview, questions, answers, feedbacks });
  } catch (error) { next(error); }
};

// DELETE /api/interviews/:id
export const deleteInterview = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const interview = await Interview.findOneAndDelete({ _id: req.params.id, userId: req.user?.userId });
    if (!interview) return next(new AppError('Interview not found', 404));

    // Cascade delete
    await Promise.all([
      Question.deleteMany({ interviewId: interview._id }),
      Answer.deleteMany({ interviewId: interview._id }),
      Feedback.deleteMany({ interviewId: interview._id }),
      ConversationSession.deleteOne({ interviewId: interview._id }),
    ]);

    return sendSuccess(res, null, 'Interview deleted');
  } catch (error) { next(error); }
};

// POST /api/interviews/:id/report
export const generateReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const interviewId = req.params.id;
    const userId = req.user?.userId;

    const interview = await Interview.findOne({ _id: interviewId, userId, status: 'completed' });
    if (!interview) return next(new AppError('Completed interview not found', 404));

    // Check if report already exists
    const existingReport = await Report.findOne({ interviewId });
    if (existingReport) return sendSuccess(res, { report: existingReport });

    // Gather Q&A + feedback data
    const [questions, answers, feedbacks, session] = await Promise.all([
      Question.find({ interviewId }).sort({ order: 1 }),
      Answer.find({ interviewId }),
      Feedback.find({ interviewId }),
      ConversationSession.findOne({ interviewId }),
    ]);

    const qAndA = questions.map(q => {
      const answer = answers.find(a => a.questionId.toString() === q._id.toString());
      const feedback = feedbacks.find(f => f.questionId.toString() === q._id.toString());
      return {
        question: q.text,
        answer: answer?.textAnswer || answer?.voiceTranscript || '',
        feedback: feedback ? {
          scores: feedback.scores as any as Record<string, number>,
          missingPoints: feedback.missingPoints,
          improvements: feedback.improvements,
          positivePoints: feedback.positivePoints,
        } : { scores: { overall: 0, technical: 0, communication: 0, confidence: 0, completeness: 0, grammar: 0 }, missingPoints: [], improvements: [], positivePoints: [] },
      };
    });

    const aiReport = await generateInterviewReport({
      interviewType: interview.type,
      difficulty: interview.difficulty,
      companyPreset: session?.companyPreset || 'generic',
      questionsAndFeedback: qAndA,
      resumeContext: session?.resumeContext,
      previousPerformanceSummary: session?.previousPerformanceSummary,
    });

    const report = await Report.create({
      interviewId,
      userId,
      overallScore: aiReport.overallScore,
      topicScores: aiReport.topicScores,
      weakTopics: aiReport.weakTopics,
      strongTopics: aiReport.strongTopics,
      totalQuestions: questions.length,
      answeredQuestions: answers.length,
      skippedQuestions: questions.length - answers.length,
      recommendations: aiReport.recommendations,
      summary: aiReport.summary,
      learningPath: aiReport.learningPath,
    });

    // Update interview score
    await Interview.findByIdAndUpdate(interviewId, { overallScore: aiReport.overallScore });

    return sendSuccess(res, { report }, 'Report generated');
  } catch (error) { next(error); }
};
