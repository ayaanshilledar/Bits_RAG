# BITS-GPT Setup Guide

## 🚀 Quick Start

Follow these steps to transform your clinical system into BITS-GPT!

---

## Step 1: Install New Dependencies

```bash
npm install
```

This will install:
- `chromadb` - Vector database client
- `@anthropic-ai/sdk` - Claude AI integration
- `openai` - OpenAI GPT-4o integration

---

## Step 2: Update Prisma Schema

Replace your current Prisma schema with the BITS-GPT schema:

```bash
# Backup current schema
cp prisma/schema.prisma prisma/schema-clinical-backup.prisma

# Use BITS-GPT schema
cp prisma/schema-bits-gpt.prisma prisma/schema.prisma

# Generate Prisma client
npm run db:generate
```

---

## Step 3: Configure Environment Variables

Copy the BITS-GPT environment template:

```bash
# Copy template
cp .env.bits-gpt .env
```

Then edit `.env` and add your API keys:

```env
# Required: Database
DATABASE_URL="postgresql://root:root@localhost:5432/bits_gpt?schema=public"

# Required: ChromaDB
CHROMA_URL="http://localhost:8000"

# Required: At least one LLM API key
ANTHROPIC_API_KEY="sk-ant-api03-..."  # Get from https://console.anthropic.com
# OR
OPENAI_API_KEY="sk-..."  # Get from https://platform.openai.com

# Required: JWT Secret
JWT_SECRET="your-super-secret-key-min-32-characters-long"
```

---

## Step 4: Start ChromaDB

You have two options:

### Option A: Docker (Recommended)

```bash
docker run -d -p 8000:8000 \
  -v chroma_data:/chroma/chroma \
  --name chromadb \
  chromadb/chroma:latest
```

### Option B: Python

```bash
pip install chromadb
chroma run --path ./chroma_data --port 8000
```

Verify it's running:
```bash
curl http://localhost:8000/api/v1/heartbeat
```

---

## Step 5: Set Up Database

```bash
# Push the new schema to your database
npm run db:push

# Note: This will DROP all existing tables!
# Make sure you've backed up any important data
```

---

## Step 6: Seed Initial Data (Optional)

Create a test user and some sample documents:

```bash
# TODO: Create seed script for BITS-GPT
# For now, you can manually create users via Prisma Studio
npm run db:studio
```

Create a test student user in Prisma Studio:
- **universityId**: `2023A7PS001U`
- **email**: `test@dubai.bits-pilani.ac.in`
- **name**: `Test Student`
- **role**: `STUDENT`
- **password**: Use bcrypt to hash a password
- **campus**: `Dubai`

---

## Step 7: Start the Application

```bash
npm run dev
```

The app will be running at: **http://localhost:3000**

---

## Step 8: Test the API

### 1. Login to get a token

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@dubai.bits-pilani.ac.in",
    "password": "your-password"
  }'
```

Save the returned `token`.

### 2. Test Chat API

```bash
curl -X POST http://localhost:3000/api/v1/chat \  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "message": "What are my outstanding dues?"
  }'
```

### 3. Test Document Ingestion (Admin only)

First, create an admin user in Prisma Studio, then:

```bash
curl -X POST http://localhost:3000/api/v1/ingest \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" \
  -d '{
    "title": "Student Handbook 2024",
    "category": "HANDBOOK",
    "document_text": "This is the BITS Pilani student handbook...",
    "isPublic": true
  }'
```

---

## 🐳 Docker Deployment (All-in-One)

If you prefer running everything in Docker:

```bash
# Make sure you have your API keys in .env
export ANTHROPIC_API_KEY="your-key"
export OPENAI_API_KEY="your-key"  
export JWT_SECRET="your-secret"

# Start all services
docker-compose up --build
```

This starts:
- PostgreSQL (port 5432)
- ChromaDB (port 8000)
- Next.js App (port 3000)

---

## Troubleshooting

### ChromaDB Connection Issues

```bash
# Check if ChromaDB is running
curl http://localhost:8000/api/v1/heartbeat

# Check Docker logs
docker logs chromadb

# Restart ChromaDB
docker restart chromadb
```

### Database Issues

```bash
# Reset database (WARNING: Deletes all data)
npm run db:push -- --force-reset

# View database in Prisma Studio
npm run db:studio
```

### LLM API Issues

- **Claude**: Verify your API key at https://console.anthropic.com
- **OpenAI**: Check your key at https://platform.openai.com/api-keys
- Make sure you have credits/billing enabled

### Module Not Found Errors

```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma client
npm run db:generate
```

---

## Next Steps

1. ✅ **Configure SSO** (Optional): Set up Google/Microsoft OAuth
2. ✅ **Ingest Documents**: Add university documents to vector DB
3. ✅ **Create Users**: Add students, faculty, admin users
4. ✅ **Test Queries**: Try different types of questions
5. ✅ **Build Frontend**: Create the chat UI (coming next)

---

## Development Workflow

```bash
# Run development server
npm run dev

# In another terminal, start ChromaDB
docker run -p 8000:8000 chromadb/chroma

# Open Prisma Studio to manage data
npm run db:studio
```

---

## Production Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random key
- [ ] Set up proper HTTPS/SSL certificates
- [ ] Configure rate limiting appropriately
- [ ] Set up monitoring and logging
- [ ] Enable database backups
- [ ] Configure CORS properly
- [ ] Set up CDN for static assets
- [ ] Enable Prisma connection pooling  
- [ ] Configure proper error tracking (Sentry, etc.)

---

## Architecture Overview

```
┌─────────────┐
│   Frontend  │
│  (Next.js)  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│        API Routes (Next.js)         │
├─────────────────────────────────────┤
│  /api/v1/chat          - Main chat  │
│  /api/v1/ingest        - Doc upload │
│  /api/auth/login       - Auth       │
└──────┬──────────────────┬───────────┘
       │                  │
       ▼                  ▼
┌──────────────┐   ┌─────────────┐
│  PostgreSQL  │   │  ChromaDB   │
│  (User Data) │   │  (Vectors)  │
└──────────────┘   └─────────────┘
       │
       ▼
┌──────────────────┐
│  LLM (Claude /   │
│     GPT-4o)      │
└──────────────────┘
       │
       ▼
┌──────────────────┐
│   ERP System     │
│  (Mock/Real)     │
└──────────────────┘
```

---

## Support

For questions or issues:
1. Check the main README: `README-BITS-GPT.md`
2. Review the implementation plan: `.agent/workflows/bits-gpt-implementation.md`
3. Check API documentation in the code files

Happy coding! 🎓
