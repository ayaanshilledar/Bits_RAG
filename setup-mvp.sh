#!/bin/bash

# BITS-GPT MVP Setup Script
# One command to set up everything for testing

echo "🚀 BITS-GPT MVP Setup Starting..."
echo ""

# Step 1: Install dependencies
echo "📦 Step 1/5: Installing dependencies..."
npm install

# Step 2: Backup current schema and use BITS-GPT schema
echo ""
echo "📝 Step 2/5: Setting up database schema..."
if [ -f "prisma/schema.prisma" ]; then
    cp prisma/schema.prisma prisma/schema-clinical-backup.prisma
    echo "   ✅ Backed up current schema to schema-clinical-backup.prisma"
fi

cp prisma/schema-bits-gpt.prisma prisma/schema.prisma
echo "   ✅ Using BITS-GPT schema"

# Step 3: Generate Prisma client
echo ""
echo "🔧 Step 3/5: Generating Prisma client..."
npm run db:generate

# Step 4: Push schema to database
echo ""
echo "🗄️  Step 4/5: Pushing schema to database..."
npm run db:push -- --skip-generate

# Step 5: Seed database
echo ""
echo "🌱 Step 5/5: Seeding test data..."
npx tsx prisma/seed-bits-gpt.ts

echo ""
echo "✨ Setup complete!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 BITS-GPT MVP is ready to test!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Start ChromaDB (in a new terminal):"
echo "   docker run -p 8000:8000 chromadb/chroma"
echo ""
echo "2. Make sure your .env has at least one API key:"
echo "   ANTHROPIC_API_KEY=sk-ant-..."
echo "   OR"
echo "   OPENAI_API_KEY=sk-..."
echo ""
echo "3. Start the application:"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:3000"
echo ""
echo "5. Login with:"
echo "   Email: test@dubai.bits-pilani.ac.in"
echo "   Password: password123"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
