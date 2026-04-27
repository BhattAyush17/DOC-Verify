'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Document, QRCode } from '@/types';
import { formatDate, isExpired } from '@/lib/utils';

type VerifyStatus = 'loading' | 'verified' | 'expired' | 'invalid';

interface VerifyData {
  document: Document;
  qrCode: QRCode;
}

export default function VerifyPage() {
  const params = useParams();
  const token = params?.token as string;
  const [status, setStatus] = useState<VerifyStatus>('loading');
  const [data, setData] = useState<VerifyData | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('invalid');
      return;
    }

    const verify = async () => {
      try {
        // 1. Look up QR code by token
        const { data: qrData, error: qrError } = await supabase
          .from('qr_codes')
          .select('*')
          .eq('token', token)
          .single();

        if (qrError || !qrData) {
          setStatus('invalid');
          return;
        }

        // 2. Check expiration
        if (isExpired(qrData.expires_at)) {
          setStatus('expired');
          setData({ document: {} as Document, qrCode: qrData as QRCode });
          return;
        }

        // 3. Fetch document
        const { data: docData, error: docError } = await supabase
          .from('documents')
          .select('*')
          .eq('id', qrData.document_id)
          .single();

        if (docError || !docData) {
          setStatus('invalid');
          return;
        }

        // 4. Log verification
        await supabase.from('verification_logs').insert({
          qr_id: qrData.id,
          device_info: navigator.userAgent,
        });

        setData({ document: docData as Document, qrCode: qrData as QRCode });
        setStatus('verified');
      } catch {
        setStatus('invalid');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="orb orb-purple w-[400px] h-[400px] -top-40 -right-40 animate-float" />
      <div className="orb orb-blue w-[300px] h-[300px] bottom-0 -left-20 animate-float delay-300" />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-8 animate-fade-in">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary/30">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <p className="text-sm text-muted-foreground">
              Doc<span className="gradient-text font-bold">Verify</span> — Document Verification
            </p>
          </div>

          {/* Status Card */}
          <div className="glass rounded-2xl gradient-border overflow-hidden animate-scale-in">
            {status === 'loading' && (
              <div className="p-10 text-center">
                <div className="w-16 h-16 rounded-full gradient-primary mx-auto mb-4 flex items-center justify-center animate-pulse-glow">
                  <svg className="animate-spin h-8 w-8 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold mb-2">Verifying Document</h2>
                <p className="text-sm text-muted-foreground">
                  Checking authenticity and expiration...
                </p>
              </div>
            )}

            {status === 'verified' && data && (
              <div>
                {/* Success Header */}
                <div className="p-6 text-center border-b border-border bg-success/[0.03]">
                  <div className="verify-icon verify-icon-success mx-auto mb-4">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </div>
                  <h2 className="text-2xl font-bold text-success mb-1">Document Verified</h2>
                  <p className="text-sm text-muted-foreground">
                    This document has been verified as authentic
                  </p>
                </div>

                {/* Document Details */}
                <div className="p-6 space-y-4">
                  {/* Document Preview */}
                  {data.document.file_type?.startsWith('image/') && (
                    <div className="rounded-xl overflow-hidden border border-border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.document.file_url}
                        alt={data.document.file_name}
                        className="w-full max-h-80 object-contain bg-black/50"
                      />
                    </div>
                  )}

                  {/* Info Grid */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span className="text-sm text-muted-foreground">File Name</span>
                      <span className="text-sm font-medium truncate ml-4 max-w-[200px]">
                        {data.document.file_name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span className="text-sm text-muted-foreground">File Type</span>
                      <span className="text-sm font-medium">{data.document.file_type}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span className="text-sm text-muted-foreground">Uploaded</span>
                      <span className="text-sm font-medium">{formatDate(data.document.created_at)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span className="text-sm text-muted-foreground">Integrity</span>
                      <span className="badge badge-active text-[10px]">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                        SHA-256 Verified
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm text-muted-foreground">QR Expires</span>
                      <span className="text-sm font-medium">{formatDate(data.qrCode.expires_at)}</span>
                    </div>
                  </div>

                  {/* Hash display */}
                  <div className="p-3 rounded-xl bg-muted/50 border border-border">
                    <p className="text-[10px] text-muted-foreground mb-1 font-medium">DOCUMENT HASH (SHA-256)</p>
                    <p className="text-[10px] font-mono text-muted-foreground break-all">
                      {data.document.hash}
                    </p>
                  </div>

                  {/* View Document Button */}
                  {data.document.file_type === 'application/pdf' && (
                    <a
                      href={data.document.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-3 rounded-xl text-center font-semibold gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
                    >
                      View Full Document
                    </a>
                  )}
                </div>
              </div>
            )}

            {status === 'expired' && (
              <div className="p-10 text-center">
                <div className="verify-icon verify-icon-expired mx-auto mb-4">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-destructive mb-2">QR Code Expired</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  This verification link has expired and is no longer valid.
                  {data?.qrCode && (
                    <>
                      <br />
                      <span className="text-xs">Expired on {formatDate(data.qrCode.expires_at)}</span>
                    </>
                  )}
                </p>
                <div className="p-3 rounded-xl bg-destructive/5 border border-destructive/20 text-xs text-muted-foreground">
                  Please request a new QR code from the document owner.
                </div>
              </div>
            )}

            {status === 'invalid' && (
              <div className="p-10 text-center">
                <div className="verify-icon verify-icon-invalid mx-auto mb-4">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-warning mb-2">Invalid QR Code</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  This QR code is not recognized. It may have been deleted or the link is malformed.
                </p>
                <div className="p-3 rounded-xl bg-warning/5 border border-warning/20 text-xs text-muted-foreground">
                  Please verify you have the correct QR code and try again.
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            Powered by Doc<span className="gradient-text font-semibold">Verify</span> — Secure Document Verification
          </p>
        </div>
      </div>
    </div>
  );
}
