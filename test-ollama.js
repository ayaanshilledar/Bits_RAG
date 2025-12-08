// Test Ollama embedding directly
async function testOllama() {
    const ollamaUrl = 'http://localhost:11434';

    console.log('Testing Ollama connection...\n');

    try {
        // Test 1: Check version
        const versionRes = await fetch(`${ollamaUrl}/api/version`);
        if (!versionRes.ok) {
            console.error('❌ Ollama not running on port 11434');
            console.error('Start Ollama: ollama serve');
            return;
        }
        const version = await versionRes.json();
        console.log(`✅ Ollama running: ${JSON.stringify(version)}\n`);

        // Test 2: Generate embedding
        console.log('Testing embedding generation...');
        const embedRes = await fetch(`${ollamaUrl}/api/embeddings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: 'nomic-embed-text',
                prompt: 'Hello world test'
            })
        });

        if (!embedRes.ok) {
            const error = await embedRes.text();
            console.error(`❌ Embedding failed: ${error}`);
            console.error('\nRun: ollama pull nomic-embed-text');
            return;
        }

        const data = await embedRes.json();
        console.log(`✅ Generated ${data.embedding.length}-dimensional embedding`);
        console.log(`First 5 values: [${data.embedding.slice(0, 5).join(', ')}]\n`);

        console.log('🎉 Ollama is ready for BITS-GPT!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\nMake sure Ollama is installed and running:');
        console.error('  1. Install: https://ollama.com/download');
        console.error('  2. Run: ollama serve');
        console.error('  3. Pull model: ollama pull nomic-embed-text');
    }
}

testOllama();
