import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { document_id, expiry_minutes } = body;

    if (!document_id || !expiry_minutes) {
      return NextResponse.json(
        { success: false, error: 'document_id and expiry_minutes are required' },
        { status: 400 }
      );
    }

    // Verify document belongs to user
    const { data: doc, error: docError } = await supabase
      .from('documents')
      .select('id')
      .eq('id', document_id)
      .eq('user_id', user.id)
      .single();

    if (docError || !doc) {
      return NextResponse.json(
        { success: false, error: 'Document not found or unauthorized' },
        { status: 404 }
      );
    }

    // Generate QR code record
    const token = crypto.randomUUID();
    const expiresAt = new Date(
      Date.now() + expiry_minutes * 60 * 1000
    ).toISOString();

    const { data: qrData, error: qrError } = await supabase
      .from('qr_codes')
      .insert({
        document_id,
        token,
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (qrError) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate QR code' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: qrData,
    });
  } catch (error) {
    console.error('QR generation error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
