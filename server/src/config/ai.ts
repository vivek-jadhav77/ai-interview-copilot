import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger';

let genAI: GoogleGenerativeAI;

export const initializeAI = (): void => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    logger.warn('⚠️ GEMINI_API_KEY not found — AI features will be unavailable');
    return;
  }

  genAI = new GoogleGenerativeAI(apiKey);
  logger.info('✅ Gemini AI initialized');
};

export const getAIModel = (modelName: string = 'gemini-2.5-flash') => {
  if (!genAI) {
    throw new Error('AI not initialized. Check GEMINI_API_KEY environment variable.');
  }

  return genAI.getGenerativeModel({
    model: modelName,
  });
};

export { genAI };