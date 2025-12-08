const dotenv = require('dotenv');
dotenv.config();

async function testOllama() {
    const host = process.env.OLLAMA_HOST || 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL || process.env.OLLAMA_DEFAULT_MODEL || 'llama3';

    console.log(`Testing Ollama connection...`);
    console.log(`Host: ${host}`);
    console.log(`Model (Resolved): ${model}`);

    try {
        const response = await fetch(`${host}/api/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: model,
                messages: [{ role: 'user', content: 'Say "Hello, everything is working!"' }],
                stream: false
            })
        });

        if (!response.ok) {
            console.error(`❌ HTTP Error: ${response.status} ${response.statusText}`);
            const text = await response.text();
            console.error('Response body:', text);
            // If model not found, giving a hint
            if (response.status === 404) {
                console.error(`\n⚠️  Model '${model}' not found in Ollama.`);
                console.error(`   Please update .env to use 'tinyllama' or run: ollama pull ${model}`);
            }
            return;
        }

        const data = await response.json();
        console.log(`✅ Success! Response: "${data.message.content}"`);

    } catch (error) {
        console.error(`❌ Connection Failed:`, error.message);
    }
}

testOllama();
