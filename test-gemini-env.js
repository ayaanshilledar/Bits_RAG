// Load .env using dotenv
require('dotenv').config();

async function testGemini() {
    const { GoogleGenerativeAI } = require('@google/generative-ai');

    const apiKey = process.env.GEMINI_API_KEY;
    console.log('GEMINI_API_KEY present:', !!apiKey);
    console.log('ANTHROPIC_API_KEY present:', !!process.env.ANTHROPIC_API_KEY);
    console.log('CHROMA_URL:', process.env.CHROMA_URL);

    if (!apiKey) {
        console.error('\n❌ GEMINI_API_KEY not found!');
        console.error('Add it to .env file: GEMINI_API_KEY=your_key_here');
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "embedding-001" });

        console.log('\nTesting embedding generation...');
        const result = await model.embedContent("Test document for embeddings");

        console.log(`✅ Gemini API Working!`);
        console.log(`   Embedding dimensions: ${result.embedding.values.length}`);

    } catch (error) {
        console.error('\n❌ Gemini API Error:', error.message);
        if (error.message.includes('API key')) {
            console.error('\n Fix: Check your GEMINI_API_KEY in .env');
        }
    }
}

testGemini();
