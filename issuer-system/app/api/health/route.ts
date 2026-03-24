import { NextResponse } from 'next/server';

/**
 * GET /api/health
 * 
 * Health check endpoint
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'issuer-system',
    timestamp: new Date().toISOString(),
  });
}
