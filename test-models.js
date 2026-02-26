import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.VITE_GEMINI_API_KEY;

if (!apiKey || apiKey === 'your_api_key_here') {
    console.error('Please set VITE_GEMINI_API_KEY in .env file');
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    try {
        console.log('Fetching available models...\n');

        // Try to list models using the API
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
        );

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        console.log('Available models:');
        console.log('================\n');

        if (data.models && data.models.length > 0) {
            data.models.forEach(model => {
                console.log(`Name: ${model.name}`);
                console.log(`Display Name: ${model.displayName}`);
                console.log(`Description: ${model.description}`);
                console.log(`Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
                console.log('---');
            });
        } else {
            console.log('No models found');
        }

    } catch (error) {
        console.error('Error listing models:', error.message);
    }
}

listModels();
