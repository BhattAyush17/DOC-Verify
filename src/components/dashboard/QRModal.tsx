'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import QRCodeLib from 'qrcode';
import { QRCode } from '@/types';
import { isExpired, getTimeRemaining, getVerifyUrl, formatDate } from '@/lib/utils';
import { EXPIRY_OPTIONS } from '@/types';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string;
  documentName: string;
  existingQRCodes: QRCode[];
  onGenerateQR: (documentId: string, expiryMinutes: number) => Promise<QRCode | null>;
  onDeleteQR: (qrId: string, documentId: string) => Promise<boolean>;
}

export default function QRModal({
  isOpen,
  onClose,
  documentId,
  documentName,
  existingQRCodes,
  onGenerateQR,
  onDeleteQR,
}: QRModalProps) {
  const [selectedExpiry, setSelectedExpiry] = useState(EXPIRY_OPTIONS[2].value); // 1 hour default
  const [customDatetime, setCustomDatetime] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<'generate' | 'existing'>(
    existingQRCodes.length > 0 ? 'existing' : 'generate'
  );
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});

  // Generate QR images for existing codes
  useEffect(() => {
    const generateImages = async () => {
      const images: Record<string, string> = {};
      for (const qr of existingQRCodes) {
        try {
          const url = getVerifyUrl(qr.token);
          const dataUrl = await QRCodeLib.toDataURL(url, {
            width: 200,
            margin: 2,
            color: { dark: '#000000', light: '#ffffff' },
          });
          images[qr.id] = dataUrl;
        } catch {
          // skip
        }
      }
      setQrImages(images);
    };
    if (existingQRCodes.length > 0) generateImages();
  }, [existingQRCodes]);

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    let expiryMinutes = selectedExpiry;

    if (useCustom && customDatetime) {
      const customDate = new Date(customDatetime);
      const now = new Date();
      expiryMinutes = Math.max(1, Math.floor((customDate.getTime() - now.getTime()) / 60000));
    }

    const result = await onGenerateQR(documentId, expiryMinutes);
    if (result) {
      setActiveTab('existing');
    }
    setGenerating(false);
  }, [documentId, onGenerateQR, selectedExpiry, useCustom, customDatetime]);

  const handleDownloadQR = useCallback(async (qr: QRCode) => {
    try {
      const url = getVerifyUrl(qr.token);
      const dataUrl = await QRCodeLib.toDataURL(url, {
        width: 400,
        margin: 3,
        color: { dark: '#000000', light: '#ffffff' },
      });
      const link = document.createElement('a');
      link.download = `qr-${documentName}-${qr.token.slice(0, 8)}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      // skip
    }
  }, [documentName]);

  const handleCopyLink = useCallback((token: string) => {
    const url = getVerifyUrl(token);
    navigator.clipboard.writeText(url);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg glass rounded-2xl shadow-2xl animate-scale-in overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold">QR Codes</h2>
            <p className="text-sm text-muted-foreground mt-0.5 truncate max-w-[300px]">{documentName}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          <button
            onClick={() => setActiveTab('existing')}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative ${
              activeTab === 'existing' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Active QR Codes ({existingQRCodes.length})
            {activeTab === 'existing' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 gradient-primary" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`flex-1 py-3 text-sm font-medium transition-colors relative ${
              activeTab === 'generate' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Generate New
            {activeTab === 'generate' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 gradient-primary" />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'generate' ? (
            /* ─── Generate Tab ───────────────────────────── */
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-3">Set Expiration Time</label>
                <div className="grid grid-cols-2 gap-2">
                  {EXPIRY_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => { setSelectedExpiry(opt.value); setUseCustom(false); }}
                      className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                        !useCustom && selectedExpiry === opt.value
                          ? 'gradient-primary text-white shadow-lg shadow-primary/20'
                          : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <button
                    onClick={() => setUseCustom(true)}
                    className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                      useCustom
                        ? 'gradient-primary text-white shadow-lg shadow-primary/20'
                        : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                    }`}
                  >
                    Custom
                  </button>
                </div>
              </div>

              {useCustom && (
                <div className="animate-scale-in">
                  <label className="block text-sm font-medium mb-2 text-muted-foreground">
                    Custom Expiry Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={customDatetime}
                    onChange={(e) => setCustomDatetime(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                  />
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={generating || (useCustom && !customDatetime)}
                className="w-full py-3.5 rounded-xl font-semibold gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="3" y="14" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                    </svg>
                    Generate QR Code
                  </>
                )}
              </button>
            </div>
          ) : (
            /* ─── Existing QR Codes Tab ──────────────────── */
            <div className="space-y-4">
              {existingQRCodes.length === 0 ? (
                <div className="text-center py-10">
                  <div className="text-4xl mb-3">📱</div>
                  <p className="font-medium mb-1">No QR codes yet</p>
                  <p className="text-sm text-muted-foreground">
                    Generate your first QR code to start sharing
                  </p>
                  <button
                    onClick={() => setActiveTab('generate')}
                    className="mt-4 px-5 py-2 rounded-xl text-sm font-medium gradient-primary text-white shadow-lg shadow-primary/20"
                  >
                    Generate Now
                  </button>
                </div>
              ) : (
                existingQRCodes.map((qr) => {
                  const expired = isExpired(qr.expires_at);
                  return (
                    <div
                      key={qr.id}
                      className={`p-4 rounded-xl border transition-all ${
                        expired
                          ? 'border-destructive/20 bg-destructive/5'
                          : 'border-border bg-muted/30'
                      }`}
                    >
                      <div className="flex gap-4">
                        {/* QR Image */}
                        <div className="flex-shrink-0">
                          {qrImages[qr.id] ? (
                            <div className="qr-container w-[80px] h-[80px]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={qrImages[qr.id]} alt="QR Code" className="w-full h-full" />
                            </div>
                          ) : (
                            <div className="w-[80px] h-[80px] rounded-xl bg-muted animate-pulse" />
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`badge ${expired ? 'badge-expired' : 'badge-active'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${expired ? 'bg-destructive' : 'bg-success'}`} />
                              {expired ? 'Expired' : 'Active'}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mb-0.5">
                            {expired ? `Expired ${formatDate(qr.expires_at)}` : getTimeRemaining(qr.expires_at)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created {formatDate(qr.created_at)}
                          </p>

                          {/* Actions */}
                          <div className="flex gap-2 mt-2">
                            {!expired && (
                              <>
                                <button
                                  onClick={() => handleCopyLink(qr.token)}
                                  className="text-xs px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium"
                                >
                                  Copy Link
                                </button>
                                <button
                                  onClick={() => handleDownloadQR(qr)}
                                  className="text-xs px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 transition-colors font-medium"
                                >
                                  Download
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => onDeleteQR(qr.id, documentId)}
                              className="text-xs px-3 py-1.5 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
