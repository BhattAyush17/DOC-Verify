import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Token is required' },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // 1. Find QR code by token
    const { data: qrData, error: qrError } = await supabase
      .from('qr_codes')
      .select('*')
      .eq('token', token)
      .single();

    if (qrError || !qrData) {
      return NextResponse.json(
        { success: false, status: 'invalid', message: 'QR code not found' },
        { status: 404 }
      );
    }

    // 2. Check expiration
    const now = new Date();
    const expiresAt = new Date(qrData.expires_at);

    if (now > expiresAt) {
      return NextResponse.json(
        { success: false, status: 'expired', message: 'QR code has expired', qr_code: qrData },
        { status: 410 }
      );
    }

    // 3. Fetch document
    const { data: docData, error: docError } = await supabase
      .from('documents')
      .select('*')
      .eq('id', qrData.document_id)
      .single();

    if (docError || !docData) {
      return NextResponse.json(
        { success: false, status: 'invalid', message: 'Document not found' },
        { status: 404 }
      );
    }

    // 4. Log verification
    const userAgent = request.headers.get('user-agent') || 'unknown';
    await supabase.from('verification_logs').insert({
      qr_id: qrData.id,
      device_info: userAgent,
    });

    // 5. Return verified document
    return NextResponse.json({
      success: true,
      status: 'verified',
      message: 'Document verified successfully',
      document: docData,
      qr_code: qrData,
    });
  } catch (error) {
    console.error('Verification error:', error);
    return NextResponse.json(
      { success: false, status: 'invalid', message: 'Verification failed' },
      { status: 500 }
    );
  }
}
