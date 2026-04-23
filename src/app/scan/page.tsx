'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import * as faceapi from 'face-api.js';
import Webcam from 'react-webcam';
import { ArrowLeft, Camera, CheckCircle2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Student {
  id: number;
  roll_number: string;
  name: string;
  face_data: number[];
  time?: string;
}

export default function ScanPage() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const [status, setStatus] = useState('Initializing models...');
  const [student, setStudent] = useState<Student | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);

  
  const webcamRef = useRef<Webcam>(null);
  const router = useRouter();

  // Load models and students
  useEffect(() => {
    const loadData = async () => {
      try {
        setStatus('Loading face detection models...');
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        
        setStatus('Fetching student records...');
        const res = await fetch('/api/students');
        const data = await res.json();
        setStudents(data);
        
        setModelsLoaded(true);
        setStatus('Ready to scan');
      } catch (err) {
        console.error(err);
        setStatus('Error loading models/data. Please refresh.');
      }
    };
    loadData();
  }, []);

  const handleScan = async () => {
    if (!webcamRef.current || recognizing) return;
    
    setRecognizing(true);
    setStatus('Scanning face...');
    
    try {
      const video = webcamRef.current.video;
      if (!video) return;

      const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        setStatus('Matching face...');
        
        // Find best match
        let bestMatch: { distance: number, student: Student | null } = { distance: 1.0, student: null };
        
        students.forEach(s => {
          if (s.face_data) {
            const distance = faceapi.euclideanDistance(detection.descriptor, s.face_data);
            if (distance < bestMatch.distance) {
              bestMatch = { distance, student: s };
            }
          }
        });

        if (bestMatch.student && bestMatch.distance < 0.5) { // 0.5 is a common threshold for face-api
          const match = bestMatch.student;

          setStatus(`Face Recognized: ${match.name}`);
          
          // Log attendance
          const logRes = await fetch('/api/attendance', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              roll_number: match.roll_number,
              name: match.name,
              status: 'Present'
            })
          });
          
          const logData = await logRes.json();
          setStudent({ ...match, time: logData.time });
          setShowModal(true);
        } else {
          setStatus('Face not recognized. Please try again.');
        }
      } else {
        setStatus('No face detected. Please look directly at the camera.');
      }
    } catch (err) {
      console.error(err);
      setStatus('Scan error. Please try again.');
    } finally {
      setRecognizing(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-slate-900 border border-emerald-500/20 rounded-3xl shadow-2xl overflow-hidden relative">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <Link href="/ready" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">
            <ArrowLeft size={20} />
            Back
          </Link>
          <h1 className="text-xl font-bold text-slate-100">Smart Face Scan</h1>
          <div className="w-20"></div> {/* Spacer */}
        </div>

        <div className="p-8 flex flex-col items-center">
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden border-2 border-emerald-500/30 bg-black shadow-inner mb-6 group">
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              className="w-full h-full object-cover"
              videoConstraints={{ facingMode: "user" }}
            />
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none"></div>
            <div className="absolute inset-[40px] border border-emerald-500/50 pointer-events-none">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500"></div>
            </div>
            
            {recognizing && (
              <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center backdrop-blur-[2px]">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 size={48} className="text-emerald-400 animate-spin" />
                  <span className="text-emerald-400 font-bold tracking-widest text-sm">ANALYZING...</span>
                </div>
              </div>
            )}
          </div>

          <div className={`w-full p-4 rounded-xl mb-6 text-center transition-all ${
            status.includes('Recognized') ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
            status.includes('Error') ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
            'bg-slate-800 text-slate-400 border border-slate-700'
          }`}>
            {status}
          </div>

          <button
            onClick={handleScan}
            disabled={!modelsLoaded || recognizing}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-black text-lg rounded-2xl transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 group"
          >
            {recognizing ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Camera size={24} className="group-hover:scale-110 transition-transform" />
            )}
            {recognizing ? 'SCANNING...' : 'START FACE SCAN'}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showModal && student && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-emerald-500 rounded-3xl shadow-[0_0_50px_-12px_rgba(16,185,129,0.5)] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-emerald-500 p-6 text-slate-950 text-center">
              <CheckCircle2 size={64} className="mx-auto mb-2" />
              <h2 className="text-2xl font-black tracking-tight">ATTENDANCE CONFIRMED</h2>
            </div>
            <div className="p-8 text-center space-y-6">
              <div>
                <p className="text-emerald-500 font-bold text-sm tracking-widest uppercase mb-1">Student Name</p>
                <h3 className="text-3xl font-bold text-white uppercase">{student.name}</h3>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-800">
                <div className="text-left">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Roll Number</p>
                  <p className="text-white font-mono">{student.roll_number}</p>
                </div>
                <div className="text-right">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Timestamp</p>
                  <p className="text-white text-sm">{student.time}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  router.push('/ready');
                }}
                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                DONE
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
