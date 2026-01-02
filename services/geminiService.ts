
import { GoogleGenAI, Type } from "@google/genai";

// Always use the recommended initialization pattern
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  /**
   * Generates a professional job description based on a title and keywords.
   */
  async generateJobDescription(title: string, keywords: string[]): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Act as a senior hiring manager. Write a professional, detailed freelancer job description for the role: "${title}". Include sections for Overview, Responsibilities, and Required Skills. Keywords to include: ${keywords.join(', ')}.`,
        config: {
          temperature: 0.7,
        },
      });
      return response.text || "Failed to generate description.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "An error occurred while generating the description.";
    }
  },

  /**
   * Recommends jobs based on a freelancer's skills.
   */
  async getJobRecommendations(skills: string[], jobs: any[]): Promise<string[]> {
    try {
      const jobSummaries = jobs.map(j => `${j.id}: ${j.title} (${j.skillsRequired.join(',')})`).join('\n');
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Given these skills: ${skills.join(', ')}, and these jobs:\n${jobSummaries}\nReturn a comma-separated list of ONLY the IDs of the top 3 most relevant jobs.`,
        config: {
          temperature: 0.1,
        },
      });
      return response.text?.split(',').map(id => id.trim()) || [];
    } catch (error) {
      console.error("Gemini Error:", error);
      return [];
    }
  },

  /**
   * AI Assistant for summarizing messages or providing advice.
   */
  async chatAssistant(query: string): Promise<string> {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
    });
    return response.text || "I'm not sure how to help with that.";
  }
};
