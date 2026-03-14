import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config({ override: true });

async function run() {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    const data = await response.json();
    const flashModel = data.models?.find(m => m.name.includes('flash'));
    console.log("Found Flash Model:", flashModel?.name);
    
    if (flashModel) {
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: flashModel.name.replace('models/', '') });
      const result = await model.generateContent("Say hello");
      const res = await result.response;
      console.log("SUCCESS:", res.text());
    } else {
      console.log("No Flash model found in:", data.models?.map(m => m.name));
    }
  } catch (error) {
    console.error("FAILED:", error.message);
  }
}

run();
