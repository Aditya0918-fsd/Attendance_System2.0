import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const records = db.prepare('SELECT * FROM attendance ORDER BY timestamp DESC').all();
    return NextResponse.json(records);
  } catch (error) {
    console.error('Fetch attendance error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { roll_number, name, status } = await req.json();
    const now = new Date().toISOString().replace('T', ' ').split('.')[0];

    db.prepare('INSERT INTO attendance (roll_number, name, timestamp, status) VALUES (?, ?, ?, ?)')
      .run(roll_number, name, now, status || 'Present');

    return NextResponse.json({ success: true, message: 'Attendance logged', time: now });
  } catch (error) {
    console.error('Log attendance error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}

