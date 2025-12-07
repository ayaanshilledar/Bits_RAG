---
description: BITS-GPT MVP Implementation Plan (8 Weeks)
---

# BITS-GPT Implementation Plan

## Project Overview
Transform the current clinical system into **BITS-GPT**: A RAG-based AI assistant for BITS Pilani university that provides:
- **General Queries**: Static institutional knowledge (handbooks, policies) via Vector Search
- **Personal Queries**: Dynamic student data via ERP integration

## Key Differences from Current System
| Current (Clinical) | Target (BITS-GPT) |
|-------------------|-------------------|
| Medical reports & patient data | Academic records & institutional knowledge |
| Doctor/Patient portals | Student/Faculty/Admin/Guest access levels |
| LightRAG local MCP server | ChromaDB + FastAPI + Cloud LLM (Claude/GPT-4o) |
| Next.js full-stack | React + Vite frontend + FastAPI backend |
| PostgreSQL only | PostgreSQL + Vector DB (ChromaDB/Pinecone) |

## Architecture Changes Required

### 1. **Backend: Next.js → FastAPI (Python)**
- Migrate from Next.js API routes to FastAPI
- Implement JWT-based authentication (SSO via Microsoft/Google)
- Create router for intent classification (GENERAL vs PERSONAL)
- Build ERP connector interface

### 2. **Frontend: Next.js → React + Vite**
- Create new React + Vite SPA
- ChatGPT-style minimalist interface
- Mobile-first responsive design
- Streaming text responses with citations

### 3. **Vector Database Integration**
- Set up ChromaDB (self-hosted MVP) or Pinecone
- Document ingestion pipeline (PDF → OCR → Embeddings → Vector Store)
- Semantic search for general queries

### 4. **LLM Integration**
- Replace local LightRAG with cloud LLM APIs
- Primary: Claude 3 Haiku (speed/cost)
- Fallback: GPT-4o (complex reasoning)
- Implement hallucination guardrails

### 5. **Data Layer**
**Static Knowledge Base (Vector RAG):**
- Academic regulations, catalogs, policies
- Campus life (hostel rules, mess menus, clubs)
- Library resources, IT support guides
- Placement records, PS-I/PS-II guidelines

**Dynamic ERP Integration:**
- Financial: Outstanding dues, payment links, transaction history
- Academic: CGPA, transcripts, enrolled courses, attendance
- Schedule: Timetable, exam dates

### 6. **Security (Zero Retention)**
- In-memory processing for personal data
- No PII logging (sanitize Student IDs, names, financials)
- mTLS encryption for Backend ↔ ERP traffic
- JWT token validation

## Implementation Phases

### **Phase 1: Foundation (Weeks 1-2)**
- [ ] Set up new project structure (FastAPI + React + Vite)
- [ ] Configure Docker for microservices
- [ ] Implement SSO integration (Microsoft/Google OAuth)
- [ ] Set up ChromaDB vector database
- [ ] Create document ingestion pipeline
- [ ] Ingest initial public PDFs (handbooks, policies)

### **Phase 2: Core Development (Weeks 3-5)**
- [ ] Build FastAPI backend skeleton
  - [ ] JWT authentication middleware
  - [ ] Intent classification router
  - [ ] Vector search endpoint
  - [ ] Mock ERP connector
- [ ] Implement RAG pipeline
  - [ ] Document chunking & embedding
  - [ ] Semantic retrieval
  - [ ] Prompt construction
- [ ] Build React UI
  - [ ] Chat interface with streaming
  - [ ] Citation pills
  - [ ] Mobile-responsive layout
- [ ] Integrate LLM API (Claude/GPT-4o)

### **Phase 3: Integration (Weeks 6-7)**
- [ ] Connect real ERP APIs (or continue with mock if unavailable)
- [ ] Security audit & penetration testing
- [ ] Prompt engineering to reduce hallucinations
- [ ] E2E testing for all user personas
- [ ] Rate limiting implementation (50 queries/hour)
- [ ] Error handling for ERP downtime

### **Phase 4: Deployment (Week 8)**
- [ ] Production deployment on AWS/Azure
- [ ] Monitoring & logging setup (sanitized)
- [ ] Performance optimization
- [ ] Pilot launch (50 users - Dubai Campus)
- [ ] User feedback collection

## API Endpoints to Implement

### 1. `POST /api/v1/chat`
**Description**: Main chat interface
**Headers**: `Authorization: Bearer <token>`
**Request Body**:
```json
{
  "message": "What are my outstanding dues?",
  "session_id": "uuid"
}
```
**Response**:
```json
{
  "reply": "Your outstanding dues are AED 2,450.00...",
  "sources": [
    {
      "type": "erp",
      "data": {...}
    }
  ]
}
```

### 2. `POST /api/v1/ingest` (Admin Only)
**Description**: Ingest new documents into vector store
**Request Body**:
```json
{
  "document_url": "s3://...",
  "category": "hostel_rules"
}
```

### 3. `GET /api/v1/health`
**Description**: Health check for ERP connectivity

## User Access Levels

| Persona | Level | Capabilities |
|---------|-------|--------------|
| Student | 1 | Personal grades, fees, attendance + general info |
| Faculty | 2 | Teaching schedules, rosters, research grants + general info |
| Admin | 3 | Department stats, reports + all general info |
| Guest | Public | Public website info only (admissions, FAQs) |

## Tech Stack Summary

**Frontend:**
- React 18
- Vite
- TailwindCSS (mobile-first)
- React Query (API state)

**Backend:**
- FastAPI (Python 3.11+)
- Pydantic (validation)
- JWT authentication
- uvicorn (ASGI server)

**Data Layer:**
- PostgreSQL (user management, sessions)
- ChromaDB / Pinecone (vector store)
- ERP REST API (external)

**LLM:**
- Anthropic Claude 3 Haiku (primary)
- OpenAI GPT-4o (fallback)

**Infrastructure:**
- Docker & Docker Compose
- AWS / Azure
- GitHub Actions (CI/CD)

## Decision Required

Should I:
1. **Create a new project** for BITS-GPT from scratch (recommended)
2. **Modify the existing clinical system** to become BITS-GPT (will require major refactoring)

Please confirm which approach you'd like to take before I proceed.
