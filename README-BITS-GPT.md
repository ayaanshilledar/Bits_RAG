# BITS-GPT - AI University Assistant

A RAG-based AI assistant for BITS Pilani University that provides unified access to institutional knowledge and personal student data.

## Overview

BITS-GPT serves as a central interface connecting users to:
1. **Static Institutional Knowledge**: Official documents, handbooks, policies via Vector Search
2. **Dynamic Personal Data**: Real-time student records via secure ERP API integration

## Features

### For Students
- Query personal grades, fees, attendance
- Access timetables and exam schedules
- Ask questions about university policies, rules, and procedures
- Get instant answers with source citations

### For Faculty
- View teaching schedules and course rosters
- Access research grants information
- Query institutional policies

### For Admins
- Ingest new documents into the knowledge base
- View usage analytics and system health
- Manage user access and permissions

## Tech Stack

- **Frontend**: Next.js 14 with  React + TypeScript
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Vector Database**: ChromaDB (for semantic search)
- **LLM**: Claude 3 Haiku (primary) / GPT-4o (fallback)
- **Authentication**: JWT + SSO (Google/Microsoft)
- **Containerization**: Docker + Docker Compose

## Architecture

### 4-Layer Data Flow

1. **Presentation Layer**: Chat interface sends queries with JWT token
2. **Orchestration Layer**: Validates auth, classifies intent (GENERAL vs PERSONAL)
3. **Data Retrieval Layer**:
   - GENERAL: Queries vector DB for relevant documents
   - PERSONAL: Calls ERP API for student data
4. **Generation Layer**: Constructs prompt and streams LLM response

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database
- ChromaDB server
- Anthropic or OpenAI API key

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.bits-gpt` to `.env` and update:

```bash
cp .env.bits-gpt .env
```

Required variables:
- `DATABASE_URL`: PostgreSQL connection string
- `CHROMA_URL`: ChromaDB server URL
- `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`: LLM API keys
- `JWT_SECRET`: Secret for JWT tokens

### 3. Start ChromaDB

```bash
# Using Docker
docker run -p 8000:8000 chromadb/chroma

# Or using Python
pip install chromadb
chroma run --path ./chroma_data
```

### 4. Set Up Database

```bash
# Use the new BITS-GPT schema
cp prisma/schema-bits-gpt.prisma prisma/schema.prisma

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push
```

### 5. Start Development Server

```bash
npm run dev
```

Application will be at: **http://localhost:3000**

## Docker Deployment

```bash
# Start all services (PostgreSQL + ChromaDB + Next.js)
docker-compose up --build

# Run only databases
docker-compose up postgres chromadb -d
```

## API Endpoints

### POST /api/v1/chat
Main chat interface for queries

**Headers**: `Authorization: Bearer <token>`

**Request**:
```json
{
  "message": "What are my outstanding dues?",
  "session_id": "optional-session-id"
}
```

**Response**:
```json
{
  "reply": "Your outstanding dues are AED 2,450.00...",
  "sources": [...],
  "session_id": "uuid",
  "intent": "PERSONAL",
  "tokensUsed": 245
}
```

### POST /api/v1/ingest (Admin Only)
Ingest documents into vector store

**Request**:
```json
{
  "title": "Student Handbook 2024",
  "category": "HANDBOOK",
  "document_text": "...",
  "isPublic": true
}
```

### POST /api/auth/login
Login with email and password

**Request**:
```json
{
  "email": "student@dubai.bits-pilani.ac.in",
  "password": "password"
}
```

**Response**:
```json
{
  "token": "jwt-token",
  "user": {...}
}
```

## User Roles & Access

| Role | Access Level | Capabilities |
|------|--------------|--------------|
| **Student** | Level 1 | Personal data + general info |
| **Faculty** | Level 2 | Teaching records + general info |
| **Admin** | Level 3 | All data + system management |
| **Guest** | Public | Public information only |

## Security

- **Zero Retention**: Personal data processed in-memory only
- **No PII Logging**: Logs are sanitized to remove sensitive information
- **mTLS Encryption**: All internal traffic is encrypted
- **Rate Limiting**: 50 queries/hour per user
- **JWT Authentication**: Secure token-based auth

## Data Sources

### Vector Database (General Knowledge)
- Academic regulations and course catalogs
- Hostel rules and mess menus
- Library guides and IT support docs
- Placement records and PS-I/PS-II guidelines

### ERP Integration (Personal Data)
- Financial: Outstanding dues, payment history
- Academic: CGPA, transcripts, attendance
- Schedule: Timetables and exam dates

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Open Prisma Studio
npm run db:studio

# Generate Prisma client
npm run db:generate
```

## Implementation Phases

### ✅ Phase 1: Foundation (Weeks 1-2)
- [x] Project setup with Next.js
- [x] Prisma schema design
- [x] ChromaDB integration
- [x] JWT authentication

### 🚧 Phase 2: Core Development (Weeks 3-5)
- [x] API routes (chat, ingest, auth)
- [x] LLM integration (Claude/GPT-4o)
- [x] Mock ERP connector
- [ ] React chat UI
- [ ] Document ingestion pipeline

### ⏳ Phase 3: Integration (Weeks 6-7)
- [ ] Real ERP API integration
- [ ] Security audit
- [ ] Prompt engineering
- [ ] E2E testing

### ⏳ Phase 4: Deployment (Week 8)
- [ ] Production deployment
- [ ] Monitoring setup
- [ ] Pilot launch

## Constraints & Edge Cases

- **ERP Downtime**: Graceful degradation to general queries only
- **Ambiguous Queries**: Bot asks clarifying questions
- **Rate Limiting**: 50 queries/hour to prevent abuse
-  **Data Latency**: 5-second timeout for ERP requests

## Future Enhancements

- Voice interface (speech-to-text)
- Proactive alerts via push notifications
- Multi-language support (Arabic/Hindi)
- Agentic workflows ("Book a room for me")

## License

MIT

## Support

For issues or questions, please contact the development team or refer to the implementation plan in `.agent/workflows/bits-gpt-implementation.md`.
