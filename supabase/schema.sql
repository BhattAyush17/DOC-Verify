-- ═══════════════════════════════════════════════════════════════
-- DocVerify Database Schema
-- Run this in your Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ─── Documents Table ────────────────────────────────────────────
create table if not exists documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  file_url text not null,
  file_name text not null,
  file_type text not null,
  file_size bigint default 0,
  created_at timestamptz default now(),
  hash text not null,
  is_verified boolean default true
);

-- ─── QR Codes Table ─────────────────────────────────────────────
create table if not exists qr_codes (
  id uuid primary key default uuid_generate_v4(),
  document_id uuid references documents(id) on delete cascade not null,
  token text unique not null,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- ─── Verification Logs Table ────────────────────────────────────
create table if not exists verification_logs (
  id uuid primary key default uuid_generate_v4(),
  qr_id uuid references qr_codes(id) on delete cascade not null,
  scanned_at timestamptz default now(),
  device_info text
);

-- ─── Indexes ────────────────────────────────────────────────────
create index if not exists idx_documents_user_id on documents(user_id);
create index if not exists idx_qr_codes_document_id on qr_codes(document_id);
create index if not exists idx_qr_codes_token on qr_codes(token);
create index if not exists idx_verification_logs_qr_id on verification_logs(qr_id);

-- ─── Row Level Security ─────────────────────────────────────────
alter table documents enable row level security;
alter table qr_codes enable row level security;
alter table verification_logs enable row level security;

-- Documents: users can only access their own documents
create policy "Users can view own documents"
  on documents for select
  using (auth.uid() = user_id);

create policy "Users can insert own documents"
  on documents for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own documents"
  on documents for delete
  using (auth.uid() = user_id);

-- QR Codes: users can manage QR codes for their own documents
create policy "Users can view own QR codes"
  on qr_codes for select
  using (
    exists (
      select 1 from documents
      where documents.id = qr_codes.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can insert QR codes for own documents"
  on qr_codes for insert
  with check (
    exists (
      select 1 from documents
      where documents.id = qr_codes.document_id
      and documents.user_id = auth.uid()
    )
  );

create policy "Users can delete own QR codes"
  on qr_codes for delete
  using (
    exists (
      select 1 from documents
      where documents.id = qr_codes.document_id
      and documents.user_id = auth.uid()
    )
  );

-- Public read access for QR verification (by token)
create policy "Anyone can verify QR by token"
  on qr_codes for select
  using (true);

-- Public read access for documents during verification
create policy "Anyone can view documents via QR verification"
  on documents for select
  using (true);

-- Verification logs: anyone can insert (public scanning)
create policy "Anyone can log verification"
  on verification_logs for insert
  with check (true);

create policy "Users can view own verification logs"
  on verification_logs for select
  using (
    exists (
      select 1 from qr_codes
      join documents on documents.id = qr_codes.document_id
      where qr_codes.id = verification_logs.qr_id
      and documents.user_id = auth.uid()
    )
  );

-- ─── Storage Bucket ─────────────────────────────────────────────
-- Create a storage bucket for documents (do this in Supabase dashboard)
-- Name: documents
-- Public: false
-- File size limit: 5MB
-- Allowed mime types: image/jpeg, image/png, image/webp, application/pdf, image/gif
