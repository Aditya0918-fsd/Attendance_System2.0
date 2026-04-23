import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { teacher_id, password } = await req.json();

    const user = db.prepare('SELECT * FROM teachers WHERE teacher_id = ? AND password = ?').get(teacher_id, password);

    if (user) {
      // In a real app, we would set a session cookie here.
      // For this conversion, we'll just return success.
      return NextResponse.json({ success: true, message: 'Login successful' });
    } else {
      return NextResponse.json({ success: false, message: 'Invalid Teacher ID or Password' }, { status: 401 });
    }
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
