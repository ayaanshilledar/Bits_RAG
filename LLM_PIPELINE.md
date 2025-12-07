# BITS-GPT LLM Pipeline Architecture

This document illustrates the dual-path architecture of the BITS-GPT system, handling both general knowledge (RAG) and personal data (ERP) queries.

## 🧠 System Architecture

```mermaid
graph TD
    User([👤 User]) -->|Sends Message| API[⚡ Chat API Endpoint]
    
    subgraph "Phase 1: Analysis"
        API -->|1. Authenticate| Auth[🔐 Auth & Permission Check]
        Auth -->|2. Check Rate Limit| Limits[⏱️ Rate Limiter]
        Limits -->|3. Classify| Classifier[🤖 Intent Classifier]
    end
    
    Classifier -->|Intent: PERSONAL| PathPersonal[Path A: Personal Data]
    Classifier -->|Intent: GENERAL| PathGeneral[Path B: General Knowledge]
    Classifier -->|Intent: MIXED| PathMixed[Path C: Mixed Query]
    
    subgraph "Path A: Personal Data Flow"
        PathPersonal -->|1. Identify Type| ERP_Type{Data Type?}
        ERP_Type -->|Fees| ERP_Finance[💰 Finance Module]
        ERP_Type -->|Grades| ERP_Academic[📚 Academic Module]
        ERP_Type -->|Schedule| ERP_Schedule[📅 Schedule Module]
        
        ERP_Finance & ERP_Academic & ERP_Schedule -->|Fetch JSON| MockDB[(🔌 ERP Connector)]
        MockDB -->|Raw Data| PersonalPrompt[📝 Personal Data Prompt]
    end
    
    subgraph "Path B: RAG Flow"
        PathGeneral -->|1. Embed Query| Embed[🔤 Embeddings Model]
        Embed -->|Vector| VectorDB[(🔍 Vector Store)]
        VectorDB -->|Top-K Chunks| Context[📄 Retrieved Context]
        Context -->|Combine| RAGPrompt[📝 RAG System Prompt]
    end
    
    subgraph "Phase 3: Generation"
        PersonalPrompt -->|Context + Query| LLM1[🧠 LLM (Gemini/Claude)]
        RAGPrompt -->|Context + Query| LLM1
        
        PathMixed -->|Combine Contexts| MixedPrompt[📝 Mixed Context Prompt]
        MixedPrompt --> LLM1
    end
    
    LLM1 -->|Generated Answer| Response([💬 Final Response])
    
    style User fill:#f9f,stroke:#333,stroke-width:2px
    style API fill:#bbf,stroke:#333,stroke-width:2px
    style LLM1 fill:#f96,stroke:#333,stroke-width:2px
    style VectorDB fill:#dfd,stroke:#333,stroke-width:2px
    style MockDB fill:#ffd,stroke:#333,stroke-width:2px
```

## 🔄 Pipeline Steps

### 1. Intent Classification
Incoming queries are classified into three types:
- **GENERAL**: "What are the library hours?", "Tell me about hostel rules"
- **PERSONAL**: "What is my GPA?", "Do I have pending fees?"
- **MIXED**: "What are the library hours and do I have any fines?"

### 2. Data Retrieval
- **Personal Queries**: The system connects to the ERP layer (currently utilizing `MOCK_STUDENT_DATA.json`) to fetch real-time student data.
- **General Queries**: The system retrieves relevant documents from the Vector Store (ChromaDB) to provide accurate context (currently simulated for MVP).

### 3. Response Generation
- **System Prompts**: Specialized prompts enforce strict rules (e.g., "never hallucinate", "protect privacy").
- **Context Injection**: Retrieved data (JSON or Text chunks) is injected into the prompt context.
- **LLM Processing**: The foundation model (Gemini Pro / Claude 3) generates the natural language response.

## 🛡️ Security & Privacy
- **RBAC**: Permissions are checked *before* any intent classification.
- **Data Isolation**: Personal data flows are only accessible to the authenticated owner.
- **Transient Processing**: Personal data is processed in-memory for the duration of the request and not stored in the vector database.
