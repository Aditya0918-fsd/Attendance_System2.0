'use client';

import Link from 'next/link';
import { Camera, List, LogOut, LayoutDashboard } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ReadyPage() {
  const router = useRouter();

  const handleLogout = () => {
    // In a real app, clear cookies/session here
    router.push('/');
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-emerald-500/20 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl">
        <div className="bg-emerald-500/10 p-8 text-center border-b border-emerald-500/20">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 mb-4 text-emerald-400">
            <LayoutDashboard size={32} />
          </div>
          <h1 className="text-3xl font-bold text-emerald-400">Teacher Dashboard</h1>
          <p className="text-slate-400 mt-2">Welcome back! Choose an action below.</p>
        </div>

        <div className="p-8 space-y-4">
          <Link
            href="/scan"
            className="flex items-center justify-between w-full p-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl transition-all group shadow-lg shadow-emerald-500/20"
          >
            <span className="flex items-center gap-3">
              <Camera size={24} />
              Start Taking Attendance
            </span>
            <div className="w-8 h-8 rounded-full bg-slate-950/20 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              →
            </div>
          </Link>

          <Link
            href="/view-attendance"
            className="flex items-center justify-between w-full p-4 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold rounded-xl border border-emerald-500/30 transition-all group"
          >
            <span className="flex items-center gap-3">
              <List size={24} />
              View Attendance Logs
            </span>
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center group-hover:translate-x-1 transition-transform">
              →
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full p-3 text-slate-500 hover:text-slate-300 font-medium transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </div>
      
      <div className="mt-8 text-slate-600 text-sm">
        Smart Attendance System v2.0
      </div>
    </main>
  );
}
