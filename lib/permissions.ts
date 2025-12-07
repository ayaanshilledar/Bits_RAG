// Role-Based Access Control (RBAC) for BITS-GPT
// Defines permissions for Admin and Student roles

import { UserRole } from '@prisma/client';

// Define all available permissions in the system
export enum Permission {
    // Chat permissions
    CHAT_GENERAL = 'chat:general',
    CHAT_PERSONAL = 'chat:personal',

    // Document permissions
    DOCUMENT_INGEST = 'document:ingest',
    DOCUMENT_LIST = 'document:list',
    DOCUMENT_DELETE = 'document:delete',
    DOCUMENT_UPDATE = 'document:update',

    // User management
    USER_VIEW_ALL = 'user:view_all',
    USER_CREATE = 'user:create',
    USER_UPDATE = 'user:update',
    USER_DELETE = 'user:delete',

    // Analytics
    ANALYTICS_VIEW_ALL = 'analytics:view_all',
    ANALYTICS_VIEW_OWN = 'analytics:view_own',

    // System configuration
    SYSTEM_CONFIG_VIEW = 'system:config_view',
    SYSTEM_CONFIG_UPDATE = 'system:config_update',

    // Rate limits
    RATE_LIMIT_OVERRIDE = 'rate_limit:override',
}

// Define role permissions
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
    ADMIN: [
        // Admin has ALL permissions
        Permission.CHAT_GENERAL,
        Permission.CHAT_PERSONAL,
        Permission.DOCUMENT_INGEST,
        Permission.DOCUMENT_LIST,
        Permission.DOCUMENT_DELETE,
        Permission.DOCUMENT_UPDATE,
        Permission.USER_VIEW_ALL,
        Permission.USER_CREATE,
        Permission.USER_UPDATE,
        Permission.USER_DELETE,
        Permission.ANALYTICS_VIEW_ALL,
        Permission.ANALYTICS_VIEW_OWN,
        Permission.SYSTEM_CONFIG_VIEW,
        Permission.SYSTEM_CONFIG_UPDATE,
        Permission.RATE_LIMIT_OVERRIDE,
    ],
    STUDENT: [
        // Students have limited permissions
        Permission.CHAT_GENERAL,
        Permission.CHAT_PERSONAL,
        Permission.ANALYTICS_VIEW_OWN,
    ],
    // Legacy roles (kept for migration compatibility)
    FACULTY: [],
    GUEST: [],
};

// Define rate limits per role
export const RATE_LIMITS: Record<UserRole, { hourly: number; daily: number }> = {
    ADMIN: {
        hourly: 500, // Higher limits for admins
        daily: 2000,
    },
    STUDENT: {
        hourly: 50, // Standard limits
        daily: 200,
    },
    FACULTY: {
        hourly: 0,
        daily: 0,
    },
    GUEST: {
        hourly: 0,
        daily: 0,
    },
};

/**
 * Check if a user role has a specific permission
 */
export function hasPermission(userRole: UserRole, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[userRole] || [];
    return permissions.includes(permission);
}

/**
 * Check if a user role has ANY of the specified permissions
 */
export function hasAnyPermission(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.some(permission => hasPermission(userRole, permission));
}

/**
 * Check if a user role has ALL of the specified permissions
 */
export function hasAllPermissions(userRole: UserRole, permissions: Permission[]): boolean {
    return permissions.every(permission => hasPermission(userRole, permission));
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(userRole: UserRole): Permission[] {
    return ROLE_PERMISSIONS[userRole] || [];
}

/**
 * Check if a role is admin
 */
export function isAdmin(userRole: UserRole): boolean {
    return userRole === 'ADMIN';
}

/**
 * Check if a role is student
 */
export function isStudent(userRole: UserRole): boolean {
    return userRole === 'STUDENT';
}

/**
 * Get rate limits for a role
 */
export function getRateLimit(userRole: UserRole): { hourly: number; daily: number } {
    return RATE_LIMITS[userRole];
}

/**
 * Middleware helper to require specific permissions
 * Throws an error if permission is not granted
 */
export function requirePermission(userRole: UserRole, permission: Permission): void {
    if (!hasPermission(userRole, permission)) {
        throw new Error(`Permission denied: ${permission} required`);
    }
}

/**
 * Middleware helper to require admin role
 * Throws an error if user is not admin
 */
export function requireAdmin(userRole: UserRole): void {
    if (!isAdmin(userRole)) {
        throw new Error('Admin access required');
    }
}
