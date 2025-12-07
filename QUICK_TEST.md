# Quick Test Guide

## 🚀 Quick Login Test

### Step 1: Start the Server
```bash
npm run dev
```

### Step 2: Test Patient Login

Go to: `http://localhost:3000/patient`

**Use these exact credentials:**

**Patient ID:** `PT-MI013XZY-94G2`

**Phone:** `+19511516938` (or try `19511516938` without the +)

Click **Login**

### Step 3: If Login Fails

1. **Open Browser DevTools** (Press F12)
2. Go to **Console** tab
3. Look for error messages
4. Check the **Network** tab to see the API request/response

### Step 4: Check Server Logs

In your terminal where `npm run dev` is running, you should see:
- `Login attempt: { patientId: '...', phone: '...' }`
- Either `Login successful for: ...` or `Patient not found with: ...`

## 🔍 Debugging

If login still fails, check:

1. **Is the dev server running?** 
   - Should see "Ready" message on `http://localhost:3000`

2. **Are there any console errors?**
   - Check browser console (F12)

3. **Is the database connected?**
   - Check terminal for Prisma errors

4. **Try a different patient:**
   - Patient ID: `PT-MI013Y14-8H2T`
   - Phone: `+14581992938`

## 📝 Alternative: Test via API Directly

You can test the login API directly:

```bash
curl "http://localhost:3000/api/patients?patientId=PT-MI013XZY-94G2&phone=%2B19511516938"
```

Or in browser:
```
http://localhost:3000/api/patients?patientId=PT-MI013XZY-94G2&phone=+19511516938
```

This should return JSON with patient data if successful.

