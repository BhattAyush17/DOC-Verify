'use client';

import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { generateFileHash, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface UploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
}

export function useUpload() {
  const { user } = useAuth();
  const [state, setState] = useState<UploadState>({
    uploading: false,
    progress: 0,
    error: null,
  });

  const uploadDocument = useCallback(
    async (file: File) => {
      if (!user) {
        setState((s) => ({ ...s, error: 'You must be logged in to upload' }));
        return null;
      }

      // Validate file type
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        setState((s) => ({ ...s, error: 'Invalid file type. Accepted: JPEG, PNG, WebP, PDF, GIF' }));
        return null;
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        setState((s) => ({ ...s, error: 'File size must be under 5MB' }));
        return null;
      }

      setState({ uploading: true, progress: 10, error: null });

      try {
        // Generate hash
        setState((s) => ({ ...s, progress: 20 }));
        const hash = await generateFileHash(file);

        // Upload to Supabase Storage
        setState((s) => ({ ...s, progress: 40 }));
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${uuidv4()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('documents')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // Get public URL
        setState((s) => ({ ...s, progress: 70 }));
        const { data: urlData } = supabase.storage
          .from('documents')
          .getPublicUrl(fileName);

        // Save metadata to DB
        setState((s) => ({ ...s, progress: 85 }));
        const { data: docData, error: dbError } = await supabase
          .from('documents')
          .insert({
            user_id: user.id,
            file_url: urlData.publicUrl,
            file_name: file.name,
            file_type: file.type,
            file_size: file.size,
            hash: hash,
            is_verified: true,
          })
          .select()
          .single();

        if (dbError) throw dbError;

        setState({ uploading: false, progress: 100, error: null });
        return docData;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        setState({ uploading: false, progress: 0, error: message });
        return null;
      }
    },
    [user]
  );

  const resetState = useCallback(() => {
    setState({ uploading: false, progress: 0, error: null });
  }, []);

  return { ...state, uploadDocument, resetState };
}
