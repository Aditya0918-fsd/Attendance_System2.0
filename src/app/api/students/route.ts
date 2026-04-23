import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const students = db.prepare('SELECT id, roll_number, name, face_data FROM students').all();
    
    // Parse face_data from JSON string back to array
    const parsedStudents = students.map((s: any) => ({
      ...s,
      face_data: JSON.parse(s.face_data)
    }));

    return NextResponse.json(parsedStudents);
  } catch (error) {
    console.error('Fetch students error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
