// ─── Document Types ─────────────────────────────────────────────
export interface Document {
  id: string;
  user_id: string;
  file_url: string;
  file_name: string;
  file_type: string;
  file_size: number;
  created_at: string;
  hash: string;
  is_verified: boolean;
}

// ─── QR Code Types ──────────────────────────────────────────────
export interface QRCode {
  id: string;
  document_id: string;
  token: string;
  expires_at: string;
  created_at: string;
}

// ─── Verification Types ─────────────────────────────────────────
export interface VerificationResult {
  status: 'verified' | 'expired' | 'invalid';
  document?: Document;
  qr_code?: QRCode;
  message: string;
}

export interface VerificationLog {
  id: string;
  qr_id: string;
  scanned_at: string;
  device_info?: string;
}

// ─── Expiry Options ─────────────────────────────────────────────
export interface ExpiryOption {
  label: string;
  value: number; // minutes
}

export const EXPIRY_OPTIONS: ExpiryOption[] = [
  { label: '5 minutes', value: 5 },
  { label: '15 minutes', value: 15 },
  { label: '1 hour', value: 60 },
  { label: '6 hours', value: 360 },
  { label: '24 hours', value: 1440 },
  { label: '7 days', value: 10080 },
  { label: '30 days', value: 43200 },
];

// ─── API Response Types ─────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
