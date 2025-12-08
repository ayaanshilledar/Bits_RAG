import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { addDocumentToVectorStore, chunkText } from '@/lib/chromadb';
import { DocumentCategory, DocumentStatus } from '@prisma/client';
import { requirePermission, Permission } from '@/lib/permissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface IngestRequest {
    document_url?: string;
    document_text?: string;
    title: string;
    category: DocumentCategory;
    metadata?: {
        academicYear?: string;
        semester?: string;
        department?: string;
        tags?: string[];
    };
    isPublic?: boolean;
    allowedRoles?: string[];
}

export async function POST(req: NextRequest) {
    try {
        // 1. Authenticate and check admin role
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const token = authHeader.substring(7);
        const decoded = await verifyToken(token);

        if (!decoded) {
            return NextResponse.json(
                { error: 'Invalid token' },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
        });

        if (!user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            );
        }

        // Check if user has permission to ingest documents
        try {
            requirePermission(user.role, Permission.DOCUMENT_INGEST);
        } catch (error) {
            return NextResponse.json(
                { error: 'Forbidden - Admin access required for document ingestion' },
                { status: 403 }
            );
        }

        // 2. Parse request
        const body: IngestRequest = await req.json();
        const {
            document_url,
            document_text,
            title,
            category,
            metadata = {},
            isPublic = false,
            allowedRoles = [],
        } = body;

        if (!title || !category) {
            return NextResponse.json(
                { error: 'Title and category are required' },
                { status: 400 }
            );
        }

        if (!document_url && !document_text) {
            return NextResponse.json(
                { error: 'Either document_url or document_text must be provided' },
                { status: 400 }
            );
        }

        // 3. Create document record
        const document = await prisma.document.create({
            data: {
                title,
                category,
                filename: document_url ? document_url.split('/').pop() || 'unknown' : 'text-input',
                fileUrl: document_url,
                academicYear: metadata.academicYear,
                semester: metadata.semester,
                department: metadata.department,
                tags: metadata.tags || [],
                isPublic,
                status: DocumentStatus.PROCESSING,
                createdBy: user.id,
            },
        });

        // 4. Process document in background
        processDocumentAsync(document.id, document_text || '', metadata);

        return NextResponse.json({
            message: 'Document ingestion started',
            documentId: document.id,
            status: 'processing',
        });

    } catch (error) {
        console.error('Ingest API error:', error);
        return NextResponse.json(
            { error: 'Failed to ingest document' },
            { status: 500 }
        );
    }
}

/**
 * Process document asynchronously
 */
async function processDocumentAsync(
    documentId: string,
    documentText: string,
    metadata: any
) {
    try {
        let text = documentText;

        // If document_url was provided, fetch it (simplified for MVP)
        // In production, this would download from S3 and use OCR if needed

        if (!text || text.length === 0) {
            throw new Error('No text content to process');
        }

        // Chunk the document
        const chunks = chunkText(text, 500, 100);

        if (chunks.length === 0) {
            throw new Error('Failed to create chunks from document');
        }

        // Add to vector store
        console.log(`[INGEST] Adding document ${documentId} to vector store...`);
        const result = await addDocumentToVectorStore({
            documentId,
            title: metadata.title || 'Untitled',
            category: metadata.category || 'GENERAL_INFO',
            chunks,
            metadata: {
                academicYear: metadata.academicYear,
                semester: metadata.semester,
                department: metadata.department,
                tags: metadata.tags,
            },
        });
        console.log(`[INGEST] Vector store success: ${result.chunkCount} chunks`);

        // Update document status
        await prisma.document.update({
            where: { id: documentId },
            data: {
                status: DocumentStatus.COMPLETED,
                chunkCount: result.chunkCount,
                processedAt: new Date(),
            },
        });

        console.log(`[INGEST] Document ${documentId} processed successfully: ${result.chunkCount} chunks`);
    } catch (error) {
        console.error(`[INGEST] Failed to process document ${documentId}:`, error);
        console.error('[INGEST] Error stack:', error.stack);
        console.error('[INGEST] Error details:', JSON.stringify(error, null, 2));

        await prisma.document.update({
            where: { id: documentId },
            data: {
                status: DocumentStatus.FAILED,
            },
        }).catch(console.error);
    }
}

/**
 * GET - List all documents (admin only)
 */
export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const token = authHeader.substring(7);
        const decoded = await verifyToken(token);

        if (!decoded) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
        });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Check if user has permission to list documents
        try {
            requirePermission(user.role, Permission.DOCUMENT_LIST);
        } catch (error) {
            return NextResponse.json(
                { error: 'Forbidden - Admin access required to list documents' },
                { status: 403 }
            );
        }

        const documents = await prisma.document.findMany({
            orderBy: { createdAt: 'desc' },
            take: 100,
        });

        return NextResponse.json({ documents });
    } catch (error) {
        console.error('List documents error:', error);
        return NextResponse.json({ error: 'Failed to list documents' }, { status: 500 });
    }
}
