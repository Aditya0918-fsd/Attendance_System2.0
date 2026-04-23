'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, RefreshCw, Search } from 'lucide-react';

interface AttendanceRecord {
  id: number;
  roll_number: string;
  name: string;
  timestamp: string;
  status: string;
}

export default function ViewAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/attendance');
      const data = await response.json();
      setRecords(data);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filteredRecords = records.filter(r => 
    r.name.toLowerCase().includes(search.toLowerCase()) || 
    r.roll_number.toLowerCase().includes(search.toLowerCase())
  );

  const exportCSV = () => {
    if (records.length === 0) return;
    
    const headers = ['Roll Number', 'Name', 'Timestamp', 'Status'];
    const csvContent = [
      headers.join(','),
      ...records.map(r => `${r.roll_number},${r.name},${r.timestamp},${r.status}`)
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'attendance_report.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="min-h-screen bg-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/ready" className="text-emerald-500 flex items-center gap-2 hover:text-emerald-400 transition-colors mb-2">
              <ArrowLeft size={20} />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-100">Attendance Logs</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={fetchRecords}
              className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-emerald-400 transition-all border border-slate-700"
              title="Refresh"
            >
              <RefreshCw size={24} className={loading ? 'animate-spin' : ''} />
            </button>
            <button 
              onClick={exportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg transition-all shadow-lg shadow-emerald-500/20"
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-3">
            <Search className="text-slate-500" size={20} />
            <input 
              type="text" 
              placeholder="Search by name or roll number..." 
              className="bg-transparent border-none outline-none text-slate-100 w-full placeholder:text-slate-600"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/50 text-slate-400 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Roll Number</th>
                  <th className="px-6 py-4 font-semibold">Name</th>
                  <th className="px-6 py-4 font-semibold">Timestamp</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-slate-800 rounded w-24"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-800 rounded w-32"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-800 rounded w-40"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-slate-800 rounded w-16"></div></td>
                    </tr>
                  ))
                ) : filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-mono text-emerald-400">{record.roll_number}</td>
                      <td className="px-6 py-4 text-slate-100 font-medium">{record.name}</td>
                      <td className="px-6 py-4 text-slate-400 text-sm">{record.timestamp}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold border border-emerald-500/20">
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
