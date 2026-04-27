'use client';

import { useState, useRef, useCallback } from 'react';
import { useUpload } from '@/hooks/useUpload';
import { ACCEPTED_FILE_TYPES, formatFileSize, MAX_FILE_SIZE } from '@/lib/utils';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const { uploading, progress, error, uploadDocument, resetState } = useUpload();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleClose = useCallback(() => {
    if (uploading) return;
    setSelectedFile(null);
    setPreviewUrl(null);
    setCameraMode(false);
    resetState();
    stopCamera();
    onClose();
  }, [uploading, onClose, resetState]);

  const handleFile = useCallback((file: File) => {
    setSelectedFile(file);
    if (file.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleUpload = async () => {
    if (!selectedFile) return;
    const result = await uploadDocument(selectedFile);
    if (result) {
      onSuccess();
      handleClose();
    }
  };

  // ─── Camera Functions ───────────────────────────────────────
  const startCamera = async () => {
    setCameraMode(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 1280, height: 720 },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraMode(false);
      alert('Camera access denied. Please allow camera permissions.');
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const file = new File([blob], `capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            handleFile(file);
            stopCamera();
            setCameraMode(false);
          }
        },
        'image/jpeg',
        0.9
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg glass rounded-2xl shadow-2xl animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-0">
          <h2 className="text-xl font-bold">Upload Document</h2>
          <button
            onClick={handleClose}
            disabled={uploading}
            className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {cameraMode ? (
            /* ─── Camera View ───────────────────────────────── */
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <div className="flex gap-3">
                <button
                  onClick={() => { stopCamera(); setCameraMode(false); }}
                  className="flex-1 py-3 rounded-xl font-medium bg-muted hover:bg-muted/80 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={capturePhoto}
                  className="flex-1 py-3 rounded-xl font-semibold gradient-primary text-white shadow-lg shadow-primary/20"
                >
                  📸 Capture
                </button>
              </div>
            </div>
          ) : selectedFile ? (
            /* ─── File Preview ──────────────────────────────── */
            <div className="space-y-4">
              {previewUrl ? (
                <div className="rounded-xl overflow-hidden border border-border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={previewUrl} alt="Preview" className="w-full max-h-64 object-contain bg-black/50" />
                </div>
              ) : (
                <div className="p-8 rounded-xl border border-border bg-muted/50 text-center">
                  <div className="text-4xl mb-3">📄</div>
                  <p className="font-medium">{selectedFile.name}</p>
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{selectedFile.name}</span>
                <span>{formatFileSize(selectedFile.size)}</span>
              </div>

              {selectedFile.size > MAX_FILE_SIZE && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  File exceeds 5MB limit
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm animate-scale-in">
                  {error}
                </div>
              )}

              {uploading && (
                <div className="space-y-2">
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    {progress < 30 ? 'Generating hash...' : progress < 60 ? 'Uploading file...' : progress < 90 ? 'Saving metadata...' : 'Finalizing...'}
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => { setSelectedFile(null); setPreviewUrl(null); resetState(); }}
                  disabled={uploading}
                  className="flex-1 py-3 rounded-xl font-medium bg-muted hover:bg-muted/80 transition-colors disabled:opacity-50"
                >
                  Change File
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading || selectedFile.size > MAX_FILE_SIZE}
                  className="flex-1 py-3 rounded-xl font-semibold gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          ) : (
            /* ─── Upload Zone ───────────────────────────────── */
            <div className="space-y-4">
              <div
                className={`upload-zone rounded-2xl p-10 text-center cursor-pointer transition-all ${dragActive ? 'dragging' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-16 h-16 rounded-2xl glass gradient-border mx-auto mb-4 flex items-center justify-center text-2xl">
                  ☁️
                </div>
                <p className="font-semibold mb-1">Drop your document here</p>
                <p className="text-sm text-muted-foreground">or click to browse</p>
                <p className="text-xs text-muted-foreground mt-3">
                  JPEG, PNG, WebP, PDF, GIF — Max 5MB
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_FILE_TYPES.join(',')}
                onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                className="hidden"
              />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-card text-muted-foreground">or</span>
                </div>
              </div>

              <button
                onClick={startCamera}
                className="w-full py-3.5 rounded-xl font-medium glass gradient-border hover:bg-white/5 transition-all flex items-center justify-center gap-2"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 4h-5L7 7H4a2 2 0 00-2 2v9a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                Capture with Camera
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
