# BITS-GPT with Ollama Embeddings - Setup Guide

## ✅ What We Fixed

Switched from Gemini (quota exhausted) to **Ollama** (runs locally, unlimited!)

## 🚀 Quick Setup (3 steps)

### Step 1: Start Ollama

```bash
# If Ollama is not installed, download from: https://ollama.com/download
# Or install via command line:

# Windows (PowerShell as Admin):
winget install Ollama.Ollama

# Once installed, Ollama should auto-start
# Or manually start it:
ollama serve
```

### Step 2: Pull the Embedding Model

```bash
# Download the nomic-embed-text model (768 dimensions, ~274MB)
ollama pull nomic-embed-text

# This will take ~1-2 minutes depending on your connection
```

### Step 3: Test & Seed

```bash
# Verify Ollama is working
node test-ollama.js

# If you see "✅ Ollama is ready", proceed to seed:
node scripts/seed-simple.js

# Wait ~10 seconds for processing, then test:
node test-mvp.js
```

## ✨ That's It!

The MVP will now use Ollama for embeddings instead of Gemini:
- ✅ **No API quotas**
- ✅ **Runs locally**
- ✅ **Free forever**
- ✅ **Same 768-dimension embeddings as Gemini**

## 🧪 Quick Test

```bash
# Login: student1@dubai.bits-pilani.ac.in / password123

# Try BOTH types of queries now:
"What are my outstanding dues?" ← ERP (works)
"What are the library hours?" ← RAG (will work once Ollama is running!)
```

## 🔧 Troubleshooting

**Ollama not found:**
```bash
# Check if installed:
ollama --version

# If not, download: https://ollama.com/download
```

**Model not found:**
```bash
ollama list  # See installed models
ollama pull nomic-embed-text  # Pull if missing
```

**Port conflict:**
```bash
# Ollama runs on port 11434 by default
# Check if something else is using it:
netstat -ano | findstr 11434

# Or change the port in .env:
OLLAMA_URL=http://localhost:11435
```

## 📊 Performance

- **Embedding speed:** ~50-100ms per chunk (on CPU)
- **GPU acceleration:** Automatic if NVIDIA GPU detected
- **Memory:** ~500MB RAM for nomic-embed-text model

---

**Ready to test?** Run `node test-ollama.js` to verify setup!
