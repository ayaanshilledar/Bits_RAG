# BITS-GPT RBAC Quick Reference

## 🎯 Two Roles System

```
┌─────────────────────────────────────────────┐
│            BITS-GPT USER ROLES              │
└─────────────────────────────────────────────┘

┌──────────────────┐          ┌──────────────────┐
│      ADMIN       │          │     STUDENT      │
│                  │          │                  │
│  Full Access     │          │  Limited Access  │
│  500/hour        │          │  50/hour         │
└──────────────────┘          └──────────────────┘
```

---

## 📊 Quick Permission Comparison

| What Can You Do? | Admin | Student |
|------------------|:-----:|:-------:|
| 💬 Ask Questions | ✅ | ✅ |
| 🔍 Personal Data | ✅ | ✅ |
| 📤 Upload Docs | ✅ | ❌ |
| 👥 Manage Users | ✅ | ❌ |
| 📈 View Analytics (All) | ✅ | ❌ |
| 📊 View Analytics (Own) | ✅ | ✅ |
| ⚙️ System Config | ✅ | ❌ |

---

## 🔑 Test Credentials

### Students (3 accounts)
```
student1@dubai.bits-pilani.ac.in : password123
student2@dubai.bits-pilani.ac.in : password123
student3@dubai.bits-pilani.ac.in : password123
```

### Admin (1 account)
```
admin@dubai.bits-pilani.ac.in : password123
```

---

## ⚡ Quick Test Commands

### Login
```bash
# Student
curl -POST http://localhost:3000/api/auth/login \
  -d '{"email":"student1@dubai.bits-pilani.ac.in","password":"password123"}'

# Admin
curl -POST http://localhost:3000/api/auth/login \
  -d '{"email":"admin@dubai.bits-pilani.ac.in","password":"password123"}'
```

### Chat (Works for Both)
```bash
curl -POST http://localhost:3000/api/v1/chat \
  -H "Authorization: Bearer TOKEN" \
  -d '{"message":"What are the hostel rules?"}'
```

### Upload Doc (Admin Only)
```bash
curl -POST http://localhost:3000/api/v1/ingest \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "title":"Test Doc",
    "category":"GENERAL_INFO",
    "document_text":"Content here"
  }'
```

---

## 📁 Files to Check

- ✅ `lib/permissions.ts` - Permission logic
- ✅ `RBAC_PERMISSIONS.md` - Full documentation  
- ✅ `TEST_CREDENTIALS_BITS_GPT.md` - All credentials
- ✅ `IMPLEMENTATION_RBAC.md` - Implementation summary

---

## 🎯 Rate Limits

```
ADMIN:    500 queries/hour  |  2,000 queries/day
STUDENT:   50 queries/hour  |    200 queries/day
```

---

**Status**: ✅ READY TO TEST

Database seeded ✅ | Permissions configured ✅ | Dev server running ✅
