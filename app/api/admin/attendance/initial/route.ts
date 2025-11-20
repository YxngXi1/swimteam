import { NextResponse } from 'next/server';
import clientPromise, { dbName } from '@/lib/mongodb';
import type { AttendanceRecord, Swimmer } from '@/types/attendance';

export async function GET() {
  const client = await clientPromise;
  const db = client.db(dbName);

  const swimmersCol = db.collection('swimmers');
  const attendanceCol = db.collection('attendance');

  const swimmerDocs = await swimmersCol.find({}).sort({ name: 1 }).toArray();
  const attendanceDocs = await attendanceCol.find({}).toArray();

  const swimmers: Swimmer[] = swimmerDocs.map((d) => ({
    id: d._id.toString(),
    name: d.name as string,
  }));

  const attendance: AttendanceRecord[] = attendanceDocs.map((d) => ({
    id: d._id.toString(),
    swimmerId: d.swimmerId as string,
    date: d.date as string,
    status: d.status as AttendanceRecord['status'],
  }));

  return NextResponse.json({ swimmers, attendance });
}