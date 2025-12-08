const dotenv = require('dotenv');
dotenv.config();

async function testRagIntegration() {
    const host = process.env.OLLAMA_HOST || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    console.log(`Testing full integration parameters on ${model}...`);

    const systemPrompt = "You are a helpful assistant found in BITS Pilani.";
    const userQuery = "What are the library rules?";

    // Construct messages exactly as lib/llm.ts does
    const allMessages = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userQuery }
    ];

    const options = {
        temperature: 0.7,
        num_predict: 1024
    };

    console.log('Sending payload:', JSON.stringify({
        model: model,
        messages: allMessages,
        stream: false,
        options: options
    }, null, 2));

    try {
        const response = await fetch(`${host}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: model,
                messages: allMessages,
                stream: false,
                options: options
            })
        });

        if (!response.ok) {
            console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
            console.error('Response:', await response.text());
            return;
        }

        const data = await response.json();
        console.log(`✅ Success! Response tokens used: ${data.eval_count}`);
        console.log(`Content: ${data.message.content}`);

    } catch (error) {
        console.error(`❌ Connection Failed:`, error.message);
    }
}

testRagIntegration();
