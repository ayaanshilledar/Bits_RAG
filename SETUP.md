# Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://root:root@localhost:5432/patient_intent?schema=public"
   NEXT_PUBLIC_RAG_API_URL="http://localhost:9621"
   RAG_API_TOKEN=""
   JWT_SECRET="your-secret-key-change-in-production"
   NEXTAUTH_URL="http://localhost:3000"
   ```

3. **Set Up Database**
   
   Make sure PostgreSQL is running, then:
   ```bash
   # Generate Prisma Client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   ```

4. **Start LightRAG Server**
   
   Ensure your LightRAG API server is running at `http://localhost:9621` (see RAG_API.md for details)

5. **Start Development Server**
   ```bash
   npm run dev
   ```

6. **Access the Application**
   - Home: http://localhost:3000
   - Doctor Portal: http://localhost:3000/doctor
   - Patient Portal: http://localhost:3000/patient

## Creating Test Data

You can create test patients and vitals using the API or directly in the database.

### Example: Create a Patient via API

```bash
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "phone": "+1234567890",
    "age": 68,
    "gender": "Female"
  }'
```

### Example: Add Vitals

```bash
curl -X POST "http://localhost:3000/api/vitals" \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "PT-XXXXX-XXXX",
    "systolic": 120,
    "diastolic": 80,
    "sugarLevels": {"fasting": 90, "postprandial": 140},
    "weight": 70.5,
    "heartRate": 72
  }'
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env file
- Verify database exists: `createdb patient_intent`

### LightRAG API Issues
- Ensure LightRAG server is running at the configured URL
- Check RAG_API_TOKEN if authentication is enabled
- Test API: `curl http://localhost:9621/health`

### Build Errors
- Run `npm install` to ensure all dependencies are installed
- Clear `.next` folder and rebuild: `rm -rf .next && npm run build`

## Next Steps

1. Create test patients and vitals
2. Test report generation in Doctor portal
3. Test patient queries in Patient portal
4. Generate PDF reports
5. View charts and analytics

