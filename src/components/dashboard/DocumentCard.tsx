'use client';

import { useState, useEffect } from 'react';
import QRCodeLib from 'qrcode';
import { Document, QRCode } from '@/types';
import { formatDate, formatFileSize, isExpired, getTimeRemaining, getVerifyUrl } from '@/lib/utils';

interface DocumentCardProps {
  document: Document & { qr_codes: QRCode[] };
  onOpenQR: (docId: string) => void;
  onDelete: (docId: string, fileUrl: string) => void;
}

export default function DocumentCard({ document: doc, onOpenQR, onDelete }: DocumentCardProps) {
  const [deleting, setDeleting] = useState(false);
  const [qrPreview, setQrPreview] = useState<string | null>(null);

  const activeQRs = doc.qr_codes.filter((qr) => !isExpired(qr.expires_at));
  const latestQR = activeQRs[activeQRs.length - 1];

  useEffect(() => {
    if (latestQR) {
      const url = getVerifyUrl(latestQR.token);
      QRCodeLib.toDataURL(url, { width: 120, margin: 1, color: { dark: '#000', light: '#fff' } })
        .then(setQrPreview)
        .catch(() => {});
    }
  }, [latestQR]);

  const handleDelete = async () => {
    if (!confirm('Delete this document and all associated QR codes?')) return;
    setDeleting(true);
    await onDelete(doc.id, doc.file_url);
    setDeleting(false);
  };

  const isImage = doc.file_type.startsWith('image/');

  return (
    <div className="group p-5 rounded-2xl glass gradient-border hover:bg-white/[0.02] transition-all duration-300 animate-fade-in">
      <div className="flex gap-4">
        {/* Preview / QR */}
        <div className="flex-shrink-0">
          {qrPreview ? (
            <div className="qr-container w-[72px] h-[72px] rounded-xl shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrPreview} alt="QR Preview" className="w-full h-full rounded-lg" />
            </div>
          ) : isImage ? (
            <div className="w-[72px] h-[72px] rounded-xl overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={doc.file_url} alt={doc.file_name} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-[72px] h-[72px] rounded-xl bg-muted flex items-center justify-center text-2xl border border-border">
              📄
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm truncate mb-1 group-hover:text-primary transition-colors">
            {doc.file_name}
          </h3>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            {/* Verified badge */}
            {doc.is_verified && (
              <span className="badge badge-active text-[10px]">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5L20 7" />
                </svg>
                Verified
              </span>
            )}

            {/* Active QR count */}
            {activeQRs.length > 0 && (
              <span className="badge badge-active text-[10px]">
                {activeQRs.length} active QR{activeQRs.length > 1 ? 's' : ''}
              </span>
            )}

            {/* Expiry info for latest */}
            {latestQR && (
              <span className="text-[10px] text-muted-foreground">
                {getTimeRemaining(latestQR.expires_at)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>{formatFileSize(doc.file_size)}</span>
            <span>•</span>
            <span>{formatDate(doc.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border/50">
        <button
          onClick={() => onOpenQR(doc.id)}
          className="flex-1 py-2 rounded-xl text-xs font-semibold gradient-primary text-white shadow-md shadow-primary/15 hover:shadow-primary/30 transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          📱 QR Codes
        </button>

        <a
          href={doc.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 px-4 rounded-xl text-xs font-medium bg-muted hover:bg-muted/80 transition-colors"
        >
          View
        </a>

        <button
          onClick={handleDelete}
          disabled={deleting}
          className="py-2 px-4 rounded-xl text-xs font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors disabled:opacity-50"
        >
          {deleting ? '...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
