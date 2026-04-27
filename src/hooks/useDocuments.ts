'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Document, QRCode } from '@/types';

interface DocumentWithQR extends Document {
  qr_codes: QRCode[];
}

export function useDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<DocumentWithQR[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('documents')
        .select(`
          *,
          qr_codes (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setDocuments((data as DocumentWithQR[]) || []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch documents';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const deleteDocument = useCallback(
    async (docId: string, fileUrl: string) => {
      try {
        // Extract file path from URL for storage deletion
        const urlParts = fileUrl.split('/documents/');
        if (urlParts.length > 1) {
          await supabase.storage.from('documents').remove([urlParts[1]]);
        }

        const { error: delError } = await supabase
          .from('documents')
          .delete()
          .eq('id', docId);

        if (delError) throw delError;
        setDocuments((prev) => prev.filter((d) => d.id !== docId));
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Delete failed';
        setError(message);
        return false;
      }
    },
    []
  );

  const generateQRCode = useCallback(
    async (documentId: string, expiryMinutes: number) => {
      try {
        const token = crypto.randomUUID();
        const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000).toISOString();

        const { data, error: insertError } = await supabase
          .from('qr_codes')
          .insert({
            document_id: documentId,
            token,
            expires_at: expiresAt,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        // Update local state
        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === documentId
              ? { ...doc, qr_codes: [...doc.qr_codes, data as QRCode] }
              : doc
          )
        );

        return data as QRCode;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'QR generation failed';
        setError(message);
        return null;
      }
    },
    []
  );

  const deleteQRCode = useCallback(
    async (qrId: string, documentId: string) => {
      try {
        const { error: delError } = await supabase
          .from('qr_codes')
          .delete()
          .eq('id', qrId);

        if (delError) throw delError;

        setDocuments((prev) =>
          prev.map((doc) =>
            doc.id === documentId
              ? { ...doc, qr_codes: doc.qr_codes.filter((qr) => qr.id !== qrId) }
              : doc
          )
        );
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Delete QR failed';
        setError(message);
        return false;
      }
    },
    []
  );

  return {
    documents,
    loading,
    error,
    fetchDocuments,
    deleteDocument,
    generateQRCode,
    deleteQRCode,
  };
}
