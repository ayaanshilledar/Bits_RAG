# 🚀 BITS-GPT Quick Start Guide

Get the BITS-GPT AI Assistant running in **5 minutes**!

## Prerequisites Checklist

- [ ] Node.js v18+ installed
- [ ] Docker Desktop running
- [ ] Ollama installed ([Download](https://ollama.com/download))

## Step-by-Step Setup

### 1️⃣ Install Dependencies (1 min)

```bash
npm install
```

### 2️⃣ Start Services (2 min)

```bash
# Start Docker services
docker-compose up -d postgres chromadb

# Pull Ollama model (first time only)
ollama pull nomic-embed-text
```

### 3️⃣ Setup Database (1 min)

```bash
# Initialize database schema
npx prisma db push

# Optional: Seed with test users
node scripts/seed-users.js
```

### 4️⃣ Add Test Data (30 sec)

```bash
# Add dummy documents for testing
node add-dummy-data.js
```

### 5️⃣ Start Server (30 sec)

```bash
npm run dev
```

## ✅ Verify Installation

1. **Open browser**: http://localhost:3000

2. **Login** with test credentials:
   ```
   Email: student1@dubai.bits-pilani.ac.in
   Password: password123
   ```

3. **Ask a question**:
   ```
   "What are the library hours?"
   ```

4. **Expected result**: Should return information about library hours from the test data! 🎉

## 🧪 Run Tests (Optional)

```bash
# Test Ollama
node test-ollama.js

# Test complete system
node test-ollama-complete.js

# Test API query
node test-rag-query.js
```

## 📋 Service URLs

- **Frontend**: http://localhost:3000
- **Ollama**: http://localhost:11434
- **ChromaDB**: http://localhost:8000
- **PostgreSQL**: localhost:5432

## 🔧 Common Issues

### Ollama Not Found
```bash
# Install Ollama first
# Windows: Download from ollama.com
# Then run:
ollama --version
```

### Docker Services Not Starting
```bash
# Check Docker is running
docker ps

# Restart services
docker-compose restart
```

### Port Already in Use
```bash
# Stop existing services
docker-compose down

# Check ports
netstat -ano | findstr "3000 8000 5432"
```

## 📖 Full Documentation

See **README.md** for:
- Complete API documentation
- Architecture details
- Production deployment
- Advanced configuration

## 🎯 Next Steps

1. **Add Real Documents**: Replace test data with actual university content
2. **Configure LLM**: Add Gemini/OpenAI API key for better responses
3. **Customize UI**: Edit `app/page.tsx` for your branding
4. **Deploy**: Follow production deployment guide in README.md

---

**Need Help?** Check the troubleshooting section in README.md or create an issue.
