# 📁 BITS-GPT Project Structure

## Root Directory

```
bits-rag/
├── 📄 README.md                 # Complete documentation
├── 📄 QUICKSTART.md             # 5-minute setup guide
├── 📄 package.json              # Dependencies
├── 📄 next.config.mjs           # Next.js configuration
├── 📄 tailwind.config.ts        # Tailwind CSS config
├── 📄 tsconfig.json             # TypeScript config
├── 📄 docker-compose.yml        # Docker services
├── 📄 .env                      # Environment variables (not in git)
├── 📄 .env.example              # Environment template
└── 📄 .gitignore                # Git ignore rules
```

## Core Application (`/app`)

```
app/
├── api/
│   ├── auth/
│   │   ├── login/route.ts       # POST /api/auth/login
│   │   └── register/route.ts    # POST /api/auth/register
│   └── v1/
│       ├── chat/route.ts        # POST /api/v1/chat (main endpoint)
│       └── ingest/route.ts      # GET/POST /api/v1/ingest
├── page.tsx                     # Main chat UI
├── login/page.tsx               # Login page
├── layout.tsx                   # Root layout
└── globals.css                  # Global styles
```

## Library Functions (`/lib`)

```
lib/
├── chromadb.ts                  # Vector store operations
│   ├── getDocumentCollection()
│   ├── generateEmbedding()      # Ollama embeddings
│   ├── searchDocuments()
│   └── addDocumentToVectorStore()
│
├── llm.ts                       # LLM integrations
│   ├── classifyIntent()
│   ├── generateRAGResponse()
│   └── generatePersonalDataResponse()
│
├── erp-connector.ts             # Mock ERP integration
│   └── fetchERPData()
│
├── auth.ts                      # Authentication
│   ├── signToken()
│   └── verifyToken()
│
├── permissions.ts               # RBAC logic
│   ├── hasPermission()
│   └── getRateLimit()
│
└── prisma.ts                    # Database client
```

## Database (`/prisma`)

```
prisma/
├── schema.prisma               # Database schema
│   ├── User
│   ├── ChatSession
│   ├── ChatMessage
│   ├── Document
│   ├── RateLimit
│   ├── ERPRequestLog
│   └── UsageAnalytics
│
└── migrations/                 # Migration history (auto-generated)
```

## Scripts (`/scripts`)

```
scripts/
├── seed-users.js               # Seed test users
├── seed-simple.js              # Seed documents
├── seed-documents.js           # Bulk document import
└── utils/
    ├── check-collections.js    # Verify ChromaDB collections
    └── check-docs.js           # Verify documents
```

## Tests

```
Root tests (keep these):
├── test-ollama.js              # Test Ollama connection
├── test-ollama-complete.js     # Test complete RAG pipeline
├── test-rag-query.js           # Test API query
├── test-full-mvp.js            # Test all features
└── add-dummy-data.js           # Quick test data setup
```

## Documentation (`/docs`)

```
docs/
├── OLLAMA-SETUP.md             # Ollama integration guide
├── OLLAMA-INTEGRATION-COMPLETE.md  # Integration details
└── RAG-FIXED.md                # RAG troubleshooting
```

## Docker Services

```yaml
services:
  postgres:      # PostgreSQL database (port 5432)
  chromadb:      # Vector database (port 8000)
  app:           # Next.js application (port 3000)
```

## Key Files Explained

### Configuration Files

- **`.env`**: Environment variables (not committed)
  - Database URLs
  - API keys
  - Ollama configuration

- **`docker-compose.yml`**: Defines all Docker services
  - PostgreSQL for main database
  - ChromaDB for vector storage
  - App service (optional production deployment)

- **`next.config.mjs`**: Next.js configuration
  - Webpack configurations
  - Image domains
  - Runtime settings

### Core Logic

- **`app/api/v1/chat/route.ts`** (Main API):
  1. Authenticates user
  2. Classifies intent (GENERAL/PERSONAL/MIXED)
  3. Routes to RAG or ERP
  4. Returns response with sources

- **`lib/chromadb.ts`** (Vector Operations):
  - Connects to Ollama for embeddings
  - Manages ChromaDB collections
  - Performs semantic search

- **`lib/llm.ts`** (LLM Integration):
  - Intent classification
  - Response generation
  - Supports multiple providers (Anthropic, OpenAI, Gemini)

### Database Schema

```prisma
User              # User accounts
ChatSession       # Conversation sessions  
ChatMessage       # Individual messages
Document          # Knowledge base documents
RateLimit         # API rate limiting
ERPRequestLog     # ERP query tracking
UsageAnalytics    # System metrics
```

## Data Flow

```
1. User Query
   ↓
2. Authentication (JWT)
   ↓
3. Intent Classification (LLM)
   ↓
4. Route Decision:
   ├── GENERAL → RAG Pipeline
   │   ├── Generate embedding (Ollama)
   │   ├── Search ChromaDB
   │   ├── Get context
   │   └── Generate response
   │
   └── PERSONAL → ERP Query
       ├── Determine data type
       ├── Fetch from ERP
       └── Format response
   ↓
5. Save to database
   ↓
6. Return to user
```

## Environment Variables

```env
# Required
DATABASE_URL              # PostgreSQL connection
CHROMA_URL               # ChromaDB URL
OLLAMA_HOST              # Ollama API endpoint
JWT_SECRET               # Auth secret

# Optional
GEMINI_API_KEY           # For LLM responses
ANTHROPIC_API_KEY        # Alternative LLM
OPENAI_API_KEY           # Alternative LLM
```

## Port Usage

- **3000**: Next.js application
- **5432**: PostgreSQL database
- **8000**: ChromaDB vector store
- **11434**: Ollama API

## Build Output

```
.next/              # Next.js build output (git-ignored)
node_modules/       # NPM dependencies (git-ignored)
dist/               # Production build (git-ignored)
```

## File Size Overview

- **Total Project**: ~500 MB (with node_modules)
- **Source Code**: ~5 MB
- **Dependencies**: ~450 MB
- **Docker Volumes**: ~100 MB

## Git Ignored Files

```
.env                # Environment secrets
node_modules/       # Dependencies
.next/              # Build output
dist/               # Production build
*.log               # Log files
.DS_Store           # macOS files
```

---

**Note**: Keep this structure for easy maintenance and collaboration.
