# BITS-GPT MVP - Complete Setup Guide

## 🎓 What is BITS-GPT?

BITS-GPT is a RAG-based (Retrieval-Augmented Generation) AI assistant for BITS Pilani University that provides:

1. **General Knowledge**: Answers about university policies, hostel rules, library services, etc. using Vector Search
2. **Personal Data**: Student-specific information like fees, grades, attendance via mock ERP integration

## ✅ MVP Features Implemented

### Backend (Fully Functional)
- ✅ JWT Authentication with role-based access control (STUDENT, FACULTY, ADMIN, GUEST)
- ✅ Intent Classification (GENERAL vs PERSONAL queries)
- ✅ ChromaDB Vector Store integration with Gemini embeddings
- ✅ Mock ERP connector for student data
- ✅ Rate limiting (50 queries/hour)
- ✅ Analytics tracking
- ✅ Document ingestion API (PDF + Text support)
- ✅ Chat API with source citations

### Frontend (Complete UI)
- ✅ Beautiful login page
- ✅ Chat interface with role-specific features
- ✅ Admin dashboard for document management
- ✅ Mobile-responsive design
- ✅ Source citation display

### Database
- ✅ PostgreSQL with Prisma ORM
- ✅ ChromaDB for vector embeddings
- ✅ Seed data for testing (5 students, 2 faculty, 1 admin)
- ✅ Sample documents (Handbook, Hostel Rules, Library Guide, etc.)

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+
- API Keys: `GEMINI_API_KEY` or `ANTHROPIC_API_KEY`

### 1. Start Services

```bash
# Start databases
docker-compose up -d postgres chromadb

# Install dependencies (if not done)
npm install

# Start Next.js dev server
npm run dev
```

### 2. Seed Database (First Time Only)

```bash
# Run database migrations
npx prisma db push

# Seed users and data  
npx prisma db seed

# Seed knowledge base documents
node scripts/seed-documents.js
```

### 3. Access the Application

Open **http://localhost:3000**

## 🔑 Test Credentials

### Student Account
- Email: `student1@dubai.bits-pilani.ac.in`
- Password: `password123`
- University ID: `2023A7PS001U`
- Features: Can ask personal queries (fees, grades) + general queries

### Admin Account
- Email: `admin@dubai.bits-pilani.ac.in`
- Password: `password123`
- Features: Everything + Document Management at `/admin`

### Guest Account
- Email: `guest@example.com`
- Password: `password123`
- Features: Public information only

## 📊 Test Queries

### General Queries (RAG-powered)
- "What are the library hours?"
- "Tell me about the hostel mess timings"
- "What is the attendance policy?"
- "How do I access the university WiFi?"
- "What companies visit for placements?"

### Personal Queries (ERP-powered)
- "What are my outstanding dues?"
- "Show me my CGPA"
- "What courses am I enrolled in?"
- "What's my attendance percentage?"

### Mixed Queries
- "My fees are due, what's the deadline according to university policy?"

## 🏗️ Architecture

```
┌─────────────────┐
│   Next.js App   │  (Port 3000)
│   (Frontend +   │
│   API Routes)   │
└────────┬────────┘
         │
         ├──────────────┬─────────────────┐
         │              │                 │
    ┌────▼────┐    ┌───▼────┐      ┌────▼─────┐
    │PostgreSQL│   │ChromaDB│      │Google    │
    │(Users,   │   │(Vector │      │ Gemini   │
    │ Sessions)│   │  Store)│      │    API   │
    └─────────┘   └────────┘      └──────────┘
```

### Data Flow

1. **User Login** → JWT Token issued
2. **User Query** → Intent Classifier (LLM)
3. **If GENERAL** → ChromaDB Retrieval → LLM + Context → Response
4. **If PERSONAL** → Mock ERP Fetch → LLM + Data → Response
5. **Response** → Stored in DB + Returned to User

## 📁 Key Files

### Backend
- `app/api/v1/chat/route.ts` - Main chat API
- `app/api/v1/ingest/route.ts` - Document ingestion
- `app/api/auth/login/route.ts` - Authentication
- `lib/chromadb.ts` - Vector store operations
- `lib/llm.ts` - LLM integration (Gemini/Claude)
- `lib/erp-connector.ts` - Mock ERP connector
- `lib/permissions.ts` - RBAC implementation

### Frontend
- `app/page.tsx` - Main chat interface
- `app/admin/page.tsx` - Admin dashboard
- `app/layout.tsx` - Root layout
- `app/globals.css` - Styling

### Configuration
- `prisma/schema.prisma` - Database schema
- `docker-compose.yml` - Service orchestration
- `.env` - Environment variables

## 🧪 Testing

### Automated Tests
```bash
# Test login and basic chat
node test-mvp.js

# Test ChromaDB connection
node test-chroma.js

# Test all API endpoints
node test-api.js
```

### Manual Testing
1. Login as student
2. Ask "What are the library hours?" → Should cite Library Services Guide
3. Ask "What are my dues?" → Should show AED 1,200.00
4. Login as admin
5. Go to `/admin` → Upload a PDF document
6. Logout and ask about the new document

## 🔧 Troubleshooting

### ChromaDB not responding
```bash
docker-compose restart chromadb
# Wait 10 seconds
curl http://localhost:8000/api/v1/heartbeat
```

### No documents in vector store
```bash
node scripts/seed-documents.js
```

### Database connection errors
```bash
docker-compose restart postgres
npx prisma db push
```

### LLM API errors
- Check `.env` for valid `GEMINI_API_KEY` or `ANTHROPIC_API_KEY`
- Verify API quota/limits

## 📚 Sample Knowledge Base

The MVP includes 5 pre-seeded documents:
1. **Student Handbook 2024** - Academic policies, grading, attendance
2. **Hostel Rules** - Accommodation, mess timings, quiet hours
3. **Library Services Guide** - Hours, borrowing, digital resources
4. **Placement Guide** - Eligibility, statistics, PS-I/PS-II info
5. **IT Services** - WiFi, VPN, software licenses

## 🎯 Core PRD Requirements Met

| Requirement | Status |
|-------------|--------|
| RAG-based knowledge retrieval | ✅ |
| Personal data via ERP | ✅ (Mock) |
| Intent classification | ✅ |
| Role-based access control | ✅ |
| Source citations | ✅ |
| Rate limiting | ✅ |
| Mobile-responsive UI | ✅ |
| Admin document management | ✅ |
| PDF ingestion | ✅ |
| Hallucination guardrails | ✅ |

## 🚧 Known Limitations (MVP Scope)

- Mock ERP (not real university integration)
- No SSO (using email/password)
- No voice interface
- English only
- No push notifications
- Documents must be manually uploaded

## 🔜 Post-MVP Enhancements

- Real ERP/LMS integration
- Microsoft/Google SSO
- Multi-language support (Arabic, Hindi)
- Streaming responses
- Voice-to-text
- Proactive alerts
- Agentic workflows ("Book a room for me")

## 📄 License

MIT

## 🤝 Support

For issues, check:
1. Docker logs: `docker-compose logs`
2. Next.js logs: Check terminal running `npm run dev`
3. Database: `npx prisma studio`
4. API: Use Postman/curl to test endpoints directly

---

**Made with ❤️ for BITS Pilani Dubai Campus**
