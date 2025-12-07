# BITS-GPT MVP Setup Script (Windows PowerShell)
# One command to set up everything for testing

Write-Host "🚀 BITS-GPT MVP Setup Starting..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Install dependencies
Write-Host "📦 Step 1/5: Installing dependencies..." -ForegroundColor Yellow
npm install

# Step 2: Backup current schema and use BITS-GPT schema
Write-Host ""
Write-Host "📝 Step 2/5: Setting up database schema..." -ForegroundColor Yellow
if (Test-Path "prisma/schema.prisma") {
    Copy-Item "prisma/schema.prisma" "prisma/schema-clinical-backup.prisma"
    Write-Host "   ✅ Backed up current schema to schema-clinical-backup.prisma" -ForegroundColor Green
}

Copy-Item "prisma/schema-bits-gpt.prisma" "prisma/schema.prisma" -Force
Write-Host "   ✅ Using BITS-GPT schema" -ForegroundColor Green

# Step 3: Generate Prisma client
Write-Host ""
Write-Host "🔧 Step 3/5: Generating Prisma client..." -ForegroundColor Yellow
npm run db:generate

# Step 4: Push schema to database
Write-Host ""
Write-Host "🗄️  Step 4/5: Pushing schema to database..." -ForegroundColor Yellow
npm run db:push -- --skip-generate

# Step 5: Seed database
Write-Host ""
Write-Host "🌱 Step 5/5: Seeding test data..." -ForegroundColor Yellow
npx tsx prisma/seed-bits-gpt.ts

Write-Host ""
Write-Host "✨ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "🎉 BITS-GPT MVP is ready to test!" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Start ChromaDB (in a new terminal):"
Write-Host "   docker run -p 8000:8000 chromadb/chroma" -ForegroundColor White
Write-Host ""
Write-Host "2. Make sure your .env has at least one API key:"
Write-Host "   ANTHROPIC_API_KEY=sk-ant-..." -ForegroundColor White
Write-Host "   OR"
Write-Host "   OPENAI_API_KEY=sk-..." -ForegroundColor White
Write-Host ""
Write-Host "3. Start the application:"
Write-Host "   npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "4. Open http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "5. Login with:"
Write-Host "   Email: test@dubai.bits-pilani.ac.in" -ForegroundColor White
Write-Host "   Password: password123" -ForegroundColor White
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host ""
