# Role-Based Access Control (RBAC) Documentation

## Overview
BITS-GPT implements a **two-role** permission system: **Admin** and **Student**. Each role has specific permissions that control what actions they can perform within the system.

## Roles

### 1. **ADMIN**
Administrators have full access to the system and can perform all operations.

#### Permissions:
- ✅ **Chat Access**
  - `chat:general` - Access general knowledge chat (vector search)
  - `chat:personal` - Access personal data queries (ERP integration)
  
- ✅ **Document Management**
  - `document:ingest` - Upload and ingest new documents into vector store
  - `document:list` - View all documents in the system
  - `document:update` - Modify existing documents
  - `document:delete` - Remove documents from the system
  
- ✅ **User Management**
  - `user:view_all` - View all users in the system
  - `user:create` - Create new user accounts
  - `user:update` - Modify user information
  - `user:delete` - Delete user accounts
  
- ✅ **Analytics & Monitoring**
  - `analytics:view_all` - View analytics for all users
  - `analytics:view_own` - View their own analytics
  
- ✅ **System Configuration**
  - `system:config_view` - View system configuration
  - `system:config_update` - Modify system configuration
  
- ✅ **Rate Limits**
  - `rate_limit:override` - Can bypass standard rate limits
  - **Hourly Limit:** 500 queries/hour
  - **Daily Limit:** 2000 queries/day

#### Use Cases:
- Upload academic documents, handbooks, regulations
- Manage user accounts
- View system-wide analytics
- Configure LLM and ERP settings
- Monitor system health

---

### 2. **STUDENT**
Students have limited access focused on using the AI assistant for their academic needs.

#### Permissions:
- ✅ **Chat Access**
  - `chat:general` - Access general knowledge chat (vector search)
  - `chat:personal` - Access personal data queries (fees, grades, schedule)
  
- ✅ **Analytics**
  - `analytics:view_own` - View their own usage analytics
  
- ❌ **Restricted Actions**
  - Cannot upload or manage documents
  - Cannot view or manage other users
  - Cannot modify system configuration
  - Cannot view system-wide analytics

- ⏱️ **Rate Limits**
  - **Hourly Limit:** 50 queries/hour
  - **Daily Limit:** 200 queries/day

#### Use Cases:
- Ask questions about university policies, regulations, hostel rules
- Query personal information (fees due, course grades, exam schedule)
- Get assistance with academic queries
- View their own chat history and usage statistics

---

## Permission Enforcement

### API Route Protection
All API routes implement permission checks using the `lib/permissions.ts` module:

```typescript
import { hasPermission, Permission, requirePermission } from '@/lib/permissions';

// Example 1: Check if user has permission
if (!hasPermission(user.role, Permission.CHAT_GENERAL)) {
    return res.status(403).json({ error: 'Permission denied' });
}

// Example 2: Require permission (throws error if not granted)
try {
    requirePermission(user.role, Permission.DOCUMENT_INGEST);
} catch (error) {
    return res.status(403).json({ error: error.message });
}
```

### Rate Limiting
Rate limits are enforced per role in the chat API:

```typescript
import { getRateLimit } from '@/lib/permissions';

const limits = getRateLimit(user.role);
// Admin: { hourly: 500, daily: 2000 }
// Student: { hourly: 50, daily: 200 }
```

---

## Test Credentials

### Students
```
Student 1:
  Email: student1@dubai.bits-pilani.ac.in
  Password: password123
  University ID: 2023A7PS001U

Student 2:
  Email: student2@dubai.bits-pilani.ac.in
  Password: password123
  University ID: 2023A7PS002U

Student 3:
  Email: student3@dubai.bits-pilani.ac.in
  Password: password123
  University ID: 2023A7PS003U
```

### Admin
```
Admin:
  Email: admin@dubai.bits-pilani.ac.in
  Password: password123
  University ID: ADMIN001
```

---

## Permission Matrix

| Feature | Admin | Student |
|---------|-------|---------|
| **Chat - General Questions** | ✅ | ✅ |
| **Chat - Personal Data** | ✅ | ✅ |
| **Upload Documents** | ✅ | ❌ |
| **Manage Documents** | ✅ | ❌ |
| **View All Users** | ✅ | ❌ |
| **Create/Edit Users** | ✅ | ❌ |
| **View All Analytics** | ✅ | ❌ |
| **View Own Analytics** | ✅ | ✅ |
| **System Configuration** | ✅ | ❌ |
| **Hourly Rate Limit** | 500 | 50 |
| **Daily Rate Limit** | 2000 | 200 |

---

## Implementation Notes

### Legacy Roles
The Prisma schema includes `FACULTY` and `GUEST` roles for backward compatibility, but they are **deprecated** and should not be used for new implementations.

### Permission Hierarchy
- **ADMIN** = All permissions
- **STUDENT** = Limited set of permissions

There is no permission inheritance or role hierarchy beyond these two roles.

### Future Enhancements
To add new permissions:
1. Add the permission to the `Permission` enum in `lib/permissions.ts`
2. Update the `ROLE_PERMISSIONS` mapping
3. Implement permission checks in relevant API routes
4. Update this documentation

---

## Security Best Practices

1. **Always verify JWT tokens** before checking permissions
2. **Use `requirePermission()`** for critical operations
3. **Implement rate limiting** for all user-facing endpoints
4. **Log permission denials** for security auditing
5. **Never bypass permission checks** in production code

---

## Related Files
- `lib/permissions.ts` - Permission definitions and utility functions
- `prisma/schema.prisma` - Role enum definition
- `app/api/v1/chat/route.ts` - Chat API with permission checks
- `app/api/v1/ingest/route.ts` - Document ingestion with admin-only access
- `prisma/seed-bits-gpt.ts` - Test user creation script
