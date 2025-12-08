# BITS-GPT with Ollama - Setup Complete ✅

## What We Accomplished

### 1. Ollama Installation & Configuration
- ✅ Ollama v0.13.1 installed and running
- ✅ nomic-embed-text model pulled (768-dimensional embeddings)
- ✅ Tested and verified working

### 2. ChromaDB Update
- ✅ Upgraded from v0.4.24 to latest version
- ✅ Fixed client/server version compatibility
- ✅ Fresh database created
- ✅ Running on port 8000

### 3. Code Changes
**`lib/chromadb.ts`:**
- ✅ Switched from Gemini to Ollama for embeddings
- ✅ Updated collection name to `bits_gpt_documents_ollama`
- ✅ Implemented direct Ollama API calls via fetch
- ✅ Added detailed logging for debugging

**Key Changes:**
```typescript
// Old: Gemini embeddings
const { GoogleGenerativeAI } = require('@google/generative-ai');

// New: Ollama embeddings
const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
const response = await fetch(`${ollamaUrl}/api/embeddings`, {
    method: 'POST',
    body: JSON.stringify({
        model: 'nomic-embed-text',
        prompt: text
    })
});
```

### 4. Services Running
```bash
✅ Ollama          - http://localhost:11434 
✅ ChromaDB        - http://localhost:8000
✅ PostgreSQL      - localhost:5432
✅ Next.js Dev     - http://localhost:3000
```

## Current Status

### ✅ Working
- Ollama embedding generation
- ChromaDB connection
- Document ingestion API
- User authentication
- ERP mock data queries

### ⚠️ Investigating
- **RAG Search**: Documents are ingested but searches return 0 results
  - Likely cause: Collection name mismatch or embedding dimension issue
  - Added detailed logging to track down the issue

## How to Test

### 1. Start All Services
```powershell
# In terminal 1: Start Docker services
docker-compose up -d chromadb postgres

# In terminal 2: Start Next.js
npm run dev

# Ollama should already be running
```

### 2. Seed Database
```powershell
node scripts/seed-simple.js
```

### 3. Run Tests
```powershell
# Test Ollama
node test-ollama.js

# Test complete system
node test-ollama-complete.js

# Test RAG query
node test-rag-query.js
```

### 4. Access UI
Open http://localhost:3000

**Test Credentials:**
- Student: `student1@dubai.bits-pilani.ac.in` / `password123`
- Admin: `admin@dubai.bits-pilani.ac.in` / `admin123`

## Troubleshooting

### If RAG queries fail:
1. Check ChromaDB is running:
   ```powershell
   curl http://localhost:8000/api/v1/heartbeat
   ``

2. Check collection status:
   ```powershell
   node check-collections.js
   ```

3. Reseed documents:
   ```powershell
   node scripts/seed-simple.js
   ```

### If Ollama fails:
1. Check Ollama is running:
   ```powershell
   ollama --version
   ```

2. Check model is installed:
   ```powershell
   ollama list
   ```

3. Pull model if missing:
   ```powershell
   ollama pull nomic-embed-text
   ```

## Environment Variables

Make sure `.env` has:
```env
# Database
DATABASE_URL="postgresql://root:root@localhost:5432/bits_gpt?schema=public"

# ChromaDB
CHROMA_URL=http://localhost:8000

# Ollama
OLLAMA_URL=http://localhost:11434

# LLM (for response generation, not embeddings)
ANTHROPIC_API_KEY=your_key_here

# JWT
JWT_SECRET=your-secret-key
```

## Next Steps

1. **Debug RAG Search**: 
   - Check server logs for detailed error messages
   - Verify collection has documents
   - Test direct ChromaDB queries

2. **Once Fixed**:
   - Run full MVP test: `node test-mvp.js`
   - Test in browser UI
   - Verify both GENERAL and PERSONAL queries work

## Benefits of Ollama

✅ **No API quotas** - Run unlimited queries  
✅ **Runs locally** - No external API calls  
✅ **Free forever** - No costs  
✅ **768-dim embeddings** - Same as Gemini  
✅ **Fast** - ~50-100ms per embedding on CPU  
✅ **GPU support** - Automatic if NVIDIA GPU detected  

## Files Modified

1. `lib/chromadb.ts` - Switched to Ollama embeddings
2. `docker-compose.yml` - Updated ChromaDB to latest version  
3. `app/api/v1/chat/route.ts` - Added error logging
4. Created test scripts:
   - `test-ollama.js`
   - `test-ollama-complete.js`
   - `test-rag-query.js`
   - `check-collections.js`

---

**Status**: Core infrastructure complete, debugging final RAG search issue.
