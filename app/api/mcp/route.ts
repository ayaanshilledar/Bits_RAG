import { NextRequest, NextResponse } from 'next/server';
import { executeMCPTool, MCP_TOOLS } from '@/lib/mcp-tools';

// Get available tools
export async function GET(request: NextRequest) {
  const tools = Object.values(MCP_TOOLS).map((tool) => ({
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema,
  }));

  return NextResponse.json({
    success: true,
    tools,
  });
}

// Execute a tool
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { toolName, args } = body;

    if (!toolName) {
      return NextResponse.json(
        { error: 'Tool name is required' },
        { status: 400 }
      );
    }

    if (!MCP_TOOLS[toolName]) {
      return NextResponse.json(
        { error: `Unknown tool: ${toolName}` },
        { status: 400 }
      );
    }

    const result = await executeMCPTool(toolName, args);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Tool execution failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error: any) {
    console.error('MCP tool execution error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to execute tool' },
      { status: 500 }
    );
  }
}

