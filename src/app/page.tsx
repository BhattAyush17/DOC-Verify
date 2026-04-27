'use client';

import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import { ShieldCheck, QrCode, Clock, CheckCircle2, Lock, History, UploadCloud } from 'lucide-react';

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="relative min-h-screen overflow-hidden bg-black selection:bg-white selection:text-black">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_at_center,white,transparent_80%)] pointer-events-none" />
        
        {/* Subtle glow at top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-white/[0.03] blur-[120px] rounded-full pointer-events-none" />

        {/* ─── Hero Section ────────────────────────────────────── */}
        <section className="relative z-10 pt-32 pb-24 px-6 flex flex-col items-center justify-center min-h-[85vh]">
          <div className="max-w-5xl mx-auto text-center flex flex-col items-center">
            {/* Badge */}
            <div className="animate-fade-in inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-8 text-sm text-gray-400">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Enterprise-Grade Document Verification
            </div>

            {/* Headline */}
            <h1 className="animate-slide-up text-5xl sm:text-7xl lg:text-8xl font-medium tracking-tighter leading-[1.05] mb-8 text-white">
              Verify documents <br className="hidden sm:block" />
              <span className="text-gray-500">instantly with QR.</span>
            </h1>

            {/* Subtitle */}
            <p className="animate-slide-up delay-100 text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed opacity-0 font-light">
              Securely hash, sign, and issue verifiable documents. Generate tamper-proof QR codes that anyone can instantly authenticate without an account.
            </p>

            {/* CTA Buttons */}
            <div className="animate-slide-up delay-200 flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 w-full sm:w-auto">
              <Link
                href="/signup"
                className="group w-full sm:w-auto px-8 py-4 rounded-full text-sm font-medium bg-white text-black hover:bg-gray-200 transition-all duration-300 flex items-center justify-center gap-2"
              >
                Start Verifying
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-full text-sm font-medium border border-white/10 text-white hover:bg-white/5 transition-all duration-300 flex items-center justify-center"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>

        {/* ─── Features Grid ───────────────────────────────────── */}
        <section className="relative z-10 py-24 px-6 border-t border-white/5 bg-black">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-3xl sm:text-5xl font-medium mb-6 tracking-tight text-white">
                Engineered for <span className="text-gray-500">trust.</span>
              </h2>
              <p className="text-gray-400 text-lg max-w-2xl mx-auto font-light">
                A definitive standard for document authenticity. Zero-knowledge by design, fast by architecture.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <div
                  key={feature.title}
                  className={`animate-slide-up opacity-0 group p-8 rounded-3xl border border-white/5 bg-[#0a0a0a] hover:bg-[#111] transition-all duration-300`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-6 text-white border border-white/10 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon size={20} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-medium mb-3 text-white">{feature.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed font-light">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── How It Works ────────────────────────────────────── */}
        <section className="relative z-10 py-24 px-6 border-t border-white/5 bg-black">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-20">
              <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
                How it works
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
              {steps.map((step, i) => (
                <div key={step.title} className="relative text-center animate-slide-up opacity-0 group" style={{ animationDelay: `${i * 150}ms` }}>
                  {i !== steps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-[60%] w-full h-[1px] bg-gradient-to-r from-white/20 to-transparent" />
                  )}
                  <div className="w-16 h-16 rounded-2xl border border-white/10 bg-[#0a0a0a] mx-auto mb-6 flex items-center justify-center text-white group-hover:border-white/30 transition-colors">
                    <step.icon size={24} strokeWidth={1.5} />
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-widest text-gray-500 mb-3">Step 0{i + 1}</div>
                  <h3 className="font-medium mb-2 text-white">{step.title}</h3>
                  <p className="text-sm text-gray-400 font-light">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Footer ──────────────────────────────────────────── */}
        <footer className="relative z-10 py-12 px-6 border-t border-white/5 bg-[#050505]">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between text-sm text-gray-500">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <div className="w-5 h-5 rounded bg-white flex items-center justify-center">
                <ShieldCheck size={12} className="text-black" strokeWidth={3} />
              </div>
              <span className="font-medium text-white">DocVerify</span>
            </div>
            <p>© {new Date().getFullYear()} DocVerify Inc. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </>
  );
}

const features = [
  {
    icon: UploadCloud,
    title: 'Secure Upload',
    description: 'Upload documents via camera or file. Each file is hashed with SHA-256 for tamper-proof integrity verification on the client side.',
  },
  {
    icon: QrCode,
    title: 'Dynamic QR Codes',
    description: 'Generate cryptographic QR codes for each document. Share them digitally or print them on physical paper for instant scanning.',
  },
  {
    icon: Clock,
    title: 'Custom Expiration',
    description: 'Set strict expiry policies from 5 minutes to 30 days. Control exactly how long your verification links and codes remain active.',
  },
  {
    icon: CheckCircle2,
    title: 'Instant Verification',
    description: 'Anyone can scan your QR code to instantly verify document authenticity — no account, app download, or setup needed.',
  },
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'QR codes contain only tokens, not sensitive data. Documents are securely stored and strictly access-controlled via Row Level Security.',
  },
  {
    icon: History,
    title: 'Audit Logs',
    description: 'Track when, where, and how your documents are verified. A complete, immutable audit trail for internal compliance and monitoring.',
  },
];

const steps = [
  {
    icon: UploadCloud,
    title: 'Upload',
    description: 'Submit your document securely',
  },
  {
    icon: Lock,
    title: 'Hash & Secure',
    description: 'Cryptographic SHA-256 signature',
  },
  {
    icon: QrCode,
    title: 'Generate QR',
    description: 'Create verifiable public link',
  },
  {
    icon: ShieldCheck,
    title: 'Verify',
    description: 'Scan to confirm authenticity',
  },
];
