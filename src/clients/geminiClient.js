import { GoogleGenAI } from '@google/genai';
import pLimit from 'p-limit';

export class AsyncGeminiClient {
    constructor(modelName = 'gemini-2.5-flash') {
        this.client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        this.modelName = modelName;
        // Limit concurrent requests to avoid rate limits
        this.limit = pLimit(5);
    }

    async generateResponseWithRetry(prompt, systemInstruction = null, retries = 5, delayMs = 2000) {
        let attempt = 0;
        while (attempt < retries) {
            try {
                return await this.limit(async () => {
                    const config = {
                        temperature: 0.0, // Recommended 0.0 for deterministic evaluations
                    };
                    if (systemInstruction) {
                        config.systemInstruction = systemInstruction;
                    }
                    
                    const response = await this.client.models.generateContent({
                        model: this.modelName,
                        contents: prompt,
                        config: config
                    });
                    
                    return response.text;
                });
            } catch (error) {
                attempt++;
                console.warn(`[Attempt ${attempt}/${retries}] Request failed: ${error.message}`);
                
                // If it's the last attempt, throw the error
                if (attempt >= retries) {
                    throw error;
                }
                
                // Exponential backoff
                const backoffDelay = delayMs * Math.pow(2, attempt - 1);
                console.log(`Waiting ${backoffDelay}ms before retrying...`);
                await new Promise(resolve => setTimeout(resolve, backoffDelay));
            }
        }
    }
}
