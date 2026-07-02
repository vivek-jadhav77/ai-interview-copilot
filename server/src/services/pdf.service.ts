import pdfParse from 'pdf-parse';
import { logger } from '../utils/logger';

export const extractTextFromPDF = async (buffer: Buffer): Promise<string> => {
  try {
    const data = await pdfParse(buffer);
    const text = data.text
      .replace(/\s{3,}/g, '\n') // collapse excessive whitespace
      .trim();
    
    if (!text || text.length < 50) {
      throw new Error('Could not extract meaningful text from PDF. The file may be image-based or empty.');
    }
    
    logger.info(`PDF parsed: ${data.numpages} pages, ${text.length} chars extracted`);
    return text;
  } catch (error: any) {
    if (error.message.includes('Could not extract')) throw error;
    logger.error('PDF parse error:', error);
    throw new Error('Failed to parse PDF file. Please ensure it is a valid PDF.');
  }
};
