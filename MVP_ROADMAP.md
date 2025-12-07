# BITS-GPT MVP Roadmap

This roadmap outlines the plan to take BITS-GPT from its current prototype state to a fully functional Minimum Viable Product (MVP).

## 🏆 MVP Goals
1. **Robust Security**: Role-based access for Students and Admins (✅ Completed)
2. **Intelligent Chat**: Dual-path responding (General vs. Personal) (✅ Implemented)
3. **Data Accuracy**: Mock ERP data for realistic testing (✅ Completed)
4. **Knowledge Base**: Working RAG with Vector Search (🚧 In Progress)
5. **Polished UI**: Professional, responsive frontend (🚧 In Progress)

---

## 📅 Phases

### Phase 1: Core Architecture (Completed) ✅
- [x] **Project Setup**: Next.js 14, TypeScript, Prisma, Postgres
- [x] **Database Schema**: Users, Roles, Chat Sessions, Documents
- [x] **RBAC System**: Admin and Student roles protected by `lib/permissions.ts`
- [x] **Intent Classification**: LLM-based router for Personal vs. General queries
- [x] **Mock ERP**: Realistic student data generator for testing

### Phase 2: RAG & Knowledge Base (High Priority) 🚧
*Goal: Enable the AI to answer questions about university policies using real documents.*

- [ ] **ChromaDB Setup**:
  - [ ] Configure local ChromaDB instance in Docker
  - [ ] Implement robust error handling for vector connection
- [ ] **Document Processing**:
  - [ ] Implement PDF text extraction (using pdf-parse)
  - [ ] Create chunking strategy (sliding window)
- [ ] **Context Window Optimization**:
  - [ ] Refine retrieval ranking (Top-K)
  - [ ] Token counting to stay within context limits

### Phase 3: Frontend Experience 🎨
*Goal: Create a "Wow" factor interface.*

- [ ] **Authentication UI**:
  - [ ] Login screen with role selector (Student/Admin/Guest)
  - [ ] Error handling and validation
- [ ] **Chat Interface**:
  - [ ] Streaming responses (for real-time feel)
  - [ ] Markdown rendering (tables, lists, bold text)
  - [ ] Source citations display (e.g., "From: Student Handbook p.12")
  - [ ] "Thinking" indicators for complex queries
- [ ] **Admin Dashboard**:
  - [ ] Document upload and management UI
  - [ ] Analytics visualization (Charts for usage/tokens)

### Phase 4: Production Readiness 🚀
*Goal: Prepare for deployment.*

- [ ] **Testing**:
  - [ ] End-to-end testing of chat flows
  - [ ] Load testing the RAG pipeline
- [ ] **Deployment**:
  - [ ] Docker Compose production configuration
  - [ ] Environment variable validation script
- [ ] **Documentation**:
  - [ ] API Reference
  - [ ] User Guide

---

## 🧠 Technical Architecture Details

### The LLM Pipeline
(See `LLM_PIPELINE.md` for visualization)

1. **User Query** -> **Auth Check** -> **Intent Classifier**
2. **If Personal**: -> **ERP Connector** (Mock JSON) -> **LLM** -> **Response**
3. **If General**: -> **Vector Store** (Chroma) -> **RAG Context** -> **LLM** -> **Response**

### The Data Layer
- **Postgres**: User accounts, chat history, usage analytics
- **ChromaDB**: Document embeddings for semantic search
- **JSON Store**: Mock ERP data for student records

---

## 🗓️ Next Immediate Steps

1. **Frontend Polish**: Build the chat UI to visualize the backend capabilities.
2. **ChromaDB Enablement**: Uncomment and fix the vector search logic in `route.ts`.
3. **Stream Responses**: Enable streaming for a better user experience.
