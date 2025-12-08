// Test Gemini embedding directly
async function testGemini() {
    const { GoogleGenerativeAI } = require('@google/generative-ai');

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('❌ GEMINI_API_KEY not found in environment!');
        process.exit(1);
    }

    console.log('Testing Gemini API...');
    console.log(`API Key present: ${apiKey.substring(0, 10)}...`);

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "embedding-001" });

        console.log('\nGenerating test embedding...');
        const result = await model.embedContent("Hello world");

        console.log(`✅ Success! Generated ${result.embedding.values.length}-dimensional embedding`);
        console.log(`First 5 values: [${result.embedding.values.slice(0, 5).join(', ')}]`);

    } catch (error) {
        console.error('❌ Gemini API Error:', error.message);
        console.error('Full error:', error);
    }
}

testGemini();
