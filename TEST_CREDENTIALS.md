# Test Credentials

Use these credentials to test the Patient Intent application.

## 🏥 Patient Portal Login

### Test Patient 1 (Recommended)
- **Name:** Roy Foster
- **Patient ID:** `PT-MI013XZY-94G2`
- **Phone:** `+19511516938` or `19511516938` (with or without +)
- **Age:** 31
- **Gender:** Female

### Test Patient 2
- **Name:** James Phillips
- **Patient ID:** `PT-MI013Y14-8H2T`
- **Phone:** `+14581992938` or `14581992938`
- **Age:** 53
- **Gender:** Male

### Test Patient 3
- **Name:** George Mendez
- **Patient ID:** `PT-MI013Y17-8GS6`
- **Phone:** `+18634251528` or `18634251528`
- **Age:** 51
- **Gender:** Male

### Test Patient 4
- **Name:** Beverly Nichols
- **Patient ID:** `PT-MI013Y18-UA6I`
- **Phone:** `+14896312419` or `14896312419`
- **Age:** 70
- **Gender:** Male

### Test Patient 5
- **Name:** Carolyn Mason
- **Patient ID:** `PT-MI013Y19-G5IA`
- **Phone:** `+14676907079` or `14676907079`
- **Age:** 62
- **Gender:** Other

## 📝 How to Login

1. Navigate to: `http://localhost:3000/patient`
2. Enter **Patient ID** (exactly as shown above)
3. Enter **Phone** number (with or without the `+` sign)
4. Click **Login**

**Note:** Make sure there are no extra spaces before or after the Patient ID or Phone number.

## 👨‍⚕️ Doctor Portal

**URL:** `http://localhost:3000/doctor`

**Note:** Doctor portal doesn't require login. Just:
1. Navigate to the doctor portal
2. Search for a patient in the sidebar
3. Click on any patient to view their data

## 📊 Current Database Stats

- **Total Patients:** 410
- **Total Reports:** 4,830
- **Total Vitals:** 102,613

## 🔄 Get More Test Credentials

Run this command to get more test patient credentials:

```bash
npx tsx scripts/get-test-credentials.ts
```

## 🧪 Testing Features

### As a Patient:
- ✅ View your medical reports
- ✅ Ask questions about your health
- ✅ View health trend charts
- ✅ Get simplified explanations

### As a Doctor:
- ✅ Search and select patients
- ✅ Generate medical reports from notes
- ✅ Query patient history
- ✅ View patient charts and analytics
- ✅ Download PDF reports

## 💡 Sample Queries to Try

### Patient Queries (These Will Work!):
- **"What medications am I currently taking?"** ✅
- **"What was my latest diagnosis?"** ✅
- **"What are my recent blood pressure readings?"** ✅
- **"Show me my recent glucose levels"** ✅
- **"Explain my latest medical report in simple language"** ✅
- **"What symptoms were noted in my recent visits?"** ✅
- **"What follow-up instructions do I have?"** ✅
- **"Show me a summary of my health data"** ✅

### Doctor Queries:
- "What was this patient's glucose trend over the last 6 months?"
- "Show me the blood pressure readings for the last 10 visits"
- "What medications is this patient currently taking?"
- "Generate a chart comparing blood pressure readings"

## 🔄 Sync Patient Data to RAG

**Important:** Patient data is automatically synced to RAG when you ask your first question. However, if you want to pre-sync:

```bash
# Sync a specific patient
npm run rag:sync:patient PT-MI013XZY-94G2

# Sync all patients (first 50)
npm run rag:sync 50
```

See `WORKING_QUERIES.md` for more details.

## 🔧 Troubleshooting Login Issues

If you're having trouble logging in:

1. **Check for extra spaces:** Make sure there are no leading or trailing spaces in Patient ID or Phone
2. **Phone format:** You can use phone with or without the `+` sign
3. **Case sensitivity:** Patient IDs are case-sensitive
4. **Check the console:** Open browser DevTools (F12) and check the Console tab for error messages
5. **Verify credentials:** Run `npx tsx scripts/get-test-credentials.ts` to get fresh credentials

## 🐛 Common Issues

- **"Patient not found"**: Double-check the Patient ID and Phone number
- **"Invalid phone number"**: The Patient ID is correct but phone doesn't match
- **Network errors**: Make sure the Next.js dev server is running (`npm run dev`)
