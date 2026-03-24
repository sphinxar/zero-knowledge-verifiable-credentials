import { NextResponse } from 'next/server';
import { loadIssuerKeypair } from '@/lib/crypto/keys';

/**
 * GET /api/public-key
 * 
 * Returns the issuer's public key
 * This is needed by verifiers to check signatures
 */
export async function GET() {
  try {
    const keypair = await loadIssuerKeypair();
    
    return NextResponse.json({
      public_key: keypair.publicKey
    });
    
  } catch (error) {
    console.error('Error loading public key:', error);
    
    return NextResponse.json({
      error: 'Failed to load public key'
    }, { status: 500 });
  }
}