# Make sure Ollama is running with nomic-embed-text model

# Check if Ollama is installed and running
curl http://localhost:11434/api/version

# Pull the embedding model (if not already available)
ollama pull nomic-embed-text

# Test the embedding endpoint
curl http://localhost:11434/api/embeddings -d '{
  "model": "nomic-embed-text",
  "prompt": "test"
}'
