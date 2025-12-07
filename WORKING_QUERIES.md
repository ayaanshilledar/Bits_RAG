# Working Queries for Patient PT-MI013XZY-94G2

After syncing patient data to RAG, you can ask these questions:

## ✅ Questions That Will Work

### About Medications
- "What medications am I currently taking?"
- "What medications were prescribed in my recent reports?"
- "What is my current treatment plan?"

### About Diagnosis
- "What was my latest diagnosis?"
- "What diagnoses have I received?"
- "What are my current health conditions?"

### About Reports
- "Explain my latest medical report in simple language"
- "What symptoms were noted in my recent visits?"
- "What follow-up instructions do I have?"
- "Show me a summary of my medical reports"

### About Vitals
- "What are my recent blood pressure readings?"
- "Show me my recent glucose levels"
- "What are my recent vitals?"
- "What was my latest blood pressure?"
- "What is my current weight?"

### General Health
- "Show me a summary of my health data"
- "What lifestyle recommendations do I have?"
- "What are my recent test results?"

## 🔄 How to Sync Patient Data

If queries aren't working, sync the patient data to RAG:

### Option 1: Automatic (Recommended)
The system now automatically syncs patient data when you ask your first question. Just ask any question and the data will be synced automatically.

### Option 2: Manual Sync via Script
```bash
npx tsx scripts/sync-patient-to-rag.ts PT-MI013XZY-94G2
```

### Option 3: Sync via API
```bash
curl -X POST http://localhost:3000/api/patients/sync-rag \
  -H "Content-Type: application/json" \
  -d '{"patientId": "PT-MI013XZY-94G2"}'
```

### Option 4: Sync All Patients
```bash
npx tsx scripts/sync-all-patients-to-rag.ts 50
```

## 📝 Sample Questions to Try

1. **"What medications am I currently taking?"**
   - Will show medications from your recent reports

2. **"What was my latest diagnosis?"**
   - Will show your most recent diagnosis

3. **"What are my recent blood pressure readings?"**
   - Will show recent BP measurements

4. **"Show me a summary of my health data"**
   - Will provide a comprehensive summary

5. **"Explain my latest medical report in simple language"**
   - Will explain your most recent report in simple terms

## ⚠️ Note

The first question you ask will automatically sync your data to RAG (this may take a few seconds). Subsequent questions will be faster.

## 🐛 Troubleshooting

If you still get "no data found":

1. **Check if data exists in database:**
   ```bash
   npx tsx scripts/get-test-credentials.ts
   ```

2. **Manually sync the patient:**
   ```bash
   npx tsx scripts/sync-patient-to-rag.ts PT-MI013XZY-94G2
   ```

3. **Check RAG server is running:**
   - Should be at `http://localhost:9621`
   - Test: `curl http://localhost:9621/health`

4. **Try a simpler question first:**
   - "What medications am I taking?"
   - "What is my latest diagnosis?"

