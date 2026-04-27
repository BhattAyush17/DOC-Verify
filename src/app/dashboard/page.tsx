'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useDocuments } from '@/hooks/useDocuments';
import Navbar from '@/components/layout/Navbar';
import DocumentCard from '@/components/dashboard/DocumentCard';
import UploadModal from '@/components/upload/UploadModal';
import QRModal from '@/components/dashboard/QRModal';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const {
    documents,
    loading: docsLoading,
    error,
    fetchDocuments,
    deleteDocument,
    generateQRCode,
    deleteQRCode,
  } = useDocuments();

  const [showUpload, setShowUpload] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 animate-pulse-glow">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const selectedDoc = documents.find((d) => d.id === selectedDocId);

  // Stats
  const totalDocs = documents.length;
  const activeQRs = documents.reduce(
    (acc, doc) =>
      acc + doc.qr_codes.filter((qr) => new Date(qr.expires_at) > new Date()).length,
    0
  );
  const expiredQRs = documents.reduce(
    (acc, doc) =>
      acc + doc.qr_codes.filter((qr) => new Date(qr.expires_at) <= new Date()).length,
    0
  );

  return (
    <>
      <Navbar />
      <main className="pt-20 pb-12 px-4 sm:px-6 max-w-7xl mx-auto">
        {/* ─── Header ─────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Manage your documents and QR codes
            </p>
          </div>
          <button
            onClick={() => setShowUpload(true)}
            className="px-6 py-3 rounded-xl font-semibold gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            Upload Document
          </button>
        </div>

        {/* ─── Stats Cards ────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Documents', value: totalDocs, icon: '📄', color: 'from-indigo-500/10 to-purple-500/10' },
            { label: 'Active QR Codes', value: activeQRs, icon: '✅', color: 'from-emerald-500/10 to-green-500/10' },
            { label: 'Expired QR Codes', value: expiredQRs, icon: '⏱️', color: 'from-red-500/10 to-orange-500/10' },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className={`p-5 rounded-2xl glass gradient-border animate-slide-up opacity-0`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className="text-3xl">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ─── Documents Grid ─────────────────────────────────── */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm animate-scale-in">
            {error}
          </div>
        )}

        {docsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-5 rounded-2xl glass animate-pulse h-48" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl glass gradient-border mx-auto mb-6 flex items-center justify-center text-4xl">
              📁
            </div>
            <h2 className="text-xl font-bold mb-2">No documents yet</h2>
            <p className="text-muted-foreground mb-6">
              Upload your first document to get started with QR verification
            </p>
            <button
              onClick={() => setShowUpload(true)}
              className="px-6 py-3 rounded-xl font-semibold gradient-primary text-white shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all"
            >
              Upload Document
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                document={doc}
                onOpenQR={(docId) => setSelectedDocId(docId)}
                onDelete={deleteDocument}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      <UploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onSuccess={fetchDocuments}
      />

      {selectedDoc && (
        <QRModal
          isOpen={!!selectedDocId}
          onClose={() => setSelectedDocId(null)}
          documentId={selectedDoc.id}
          documentName={selectedDoc.file_name}
          existingQRCodes={selectedDoc.qr_codes}
          onGenerateQR={generateQRCode}
          onDeleteQR={deleteQRCode}
        />
      )}
    </>
  );
}
