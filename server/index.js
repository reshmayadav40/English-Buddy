import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config({ override: true });

const app = express();
const port = process.env.PORT || 5000;

console.log('API Key present:', !!process.env.GEMINI_API_KEY);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use(cors());
app.use(express.json());

const AVAILABLE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-1.5-flash",
  "gemini-1.5-pro"
];

async function generateWithFallback(prompt, isJson = false) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  let lastError = null;

  for (const modelName of AVAILABLE_MODELS) {
    try {
      console.log(`Trying model: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      if (isJson) {
        text = text.replace(/```json|```/g, '').trim();
        return JSON.parse(text);
      }
      return text;
    } catch (error) {
      console.error(`Model ${modelName} failed:`, error.message);
      lastError = error;
      // If it's an API key error, don't keep trying models
      if (error.message.includes('API key expired') || error.message.includes('API_KEY_INVALID')) {
        throw error;
      }
      continue;
    }
  }
  throw lastError;
}

// Endpoint for Learn Mode
app.post('/api/learn', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });

  try {
    const prompt = `You are an expert English teacher for children. Explain the topic "${topic}" to a beginner student.
    
    REQUIRED STRUCTURE (Markdown format):
    
    # 🌟 What is ${topic}?
    (Provide a clear, simple explanation in 3-4 sentences.)
    
    # 📚 Different Types of ${topic}
    (Explain the different categories or types of this topic. For example, if it's Nouns, mention Common, Proper, etc. If it's Tenses, mention Past, Present, Future. Explain each type simply.)
    
    # ✨ Let's See Many Examples!
    (Provide at least 5 great examples. For each example, use a fun sentence and explain why it's correct.)
    
    # 💡 Pro Tips
    (Give 2-3 simple rules or tips to remember this topic easily.)
    
    # 🌈 Summary
    (One final encouraging summary sentence.)
    
    Use a friendly tone with lots of emojis. Make it very detailed but use easy English.`;

    const content = await generateWithFallback(prompt);
    res.json({ content });
  } catch (error) {
    console.error('Error in /api/learn:', error);
    res.status(500).json({ 
      error: 'Failed to generate explanation',
      details: error.message 
    });
  }
});

// Endpoint for Test Mode
app.post('/api/test', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic is required' });

  try {
    const prompt = `Generate a comprehensive English grammar test on the topic "${topic}". 
    Create exactly 8 random questions. 
    Mix Multiple Choice Questions (MCQ) and Fill-in-the-blank questions.
    The questions should be suitable for a beginner level.
    
    CRITICAL: Format the output strictly as a JSON array of objects. 
    Each object structure:
    {
      "type": "mcq" | "fitb",
      "question": "The question text",
      "options": ["Option A", "Option B", "Option C", "Option D"], // Only for mcq
      "correct_answer": "The exact correct answer string",
      "explanation": "A very brief explanation of why this is correct"
    }`;

    const questions = await generateWithFallback(prompt, true);
    res.json({ questions });
  } catch (error) {
    console.error('Error in /api/test:', error);
    res.status(500).json({ 
      error: 'Failed to generate test',
      details: error.message 
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
