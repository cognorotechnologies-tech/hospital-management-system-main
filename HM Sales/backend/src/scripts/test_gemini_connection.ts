
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';

// Explicitly load .env from backend root
dotenv.config({ path: path.join(__dirname, '../../.env') });

const API_KEY = process.env.GEMINI_API_KEY;

console.log('Testing Gemini API Connection...');
console.log('API Key present:', !!API_KEY);
if (API_KEY) {
    console.log('API Key prefix:', API_KEY.substring(0, 10) + '...');
} else {
    console.error('ERROR: GEMINI_API_KEY is missing in .env');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);

async function testModel(modelName: string) {
    console.log(`\nTesting model: ${modelName}`);
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent('Say hello');
        console.log(`SUCCESS: ${modelName} responded:`, result.response.text());
        return true;
    } catch (error: any) {
        console.error(`FAILED: ${modelName} error:`, error.message);
        return false;
    }
}

async function run() {
    // Test Flash first
    const flashWorking = await testModel('gemini-1.5-flash');

    // Test Pro
    const proWorking = await testModel('gemini-1.5-pro');

    // Test Legacy Pro
    const legacyWorking = await testModel('gemini-pro');

    console.log('\n--- Summary ---');
    console.log('gemini-1.5-flash:', flashWorking ? 'WORKING' : 'FAILED');
    console.log('gemini-1.5-pro:', proWorking ? 'WORKING' : 'FAILED');
    console.log('gemini-pro:', legacyWorking ? 'WORKING' : 'FAILED');
}

run();
