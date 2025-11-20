// app/api/swimmer/attendance/route.ts
import { NextResponse } from 'next/server';
import clientPromise, { dbName } from '@/lib/mongodb';
import type { AttendanceRecord, Swimmer } from '@/types/attendance';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get('name');

  if (!name) {
    return new NextResponse('Missing "name" query param', { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(dbName);

  const swimmersCol = db.collection('swimmers');
  const attendanceCol = db.collection('attendance');

  // Case-insensitive match for swimmer name
  const swimmerDoc = await swimmersCol.findOne({
    name: { $regex: `^${name}$`, $options: 'i' },
  });

  if (!swimmerDoc) {
    return NextResponse.json(
      { error: 'Swimmer not found' },
      { status: 404 }
    );
  }

  const swimmer: Swimmer = {
    id: swimmerDoc._id.toString(),
    name: swimmerDoc.name as string,
  };

  const attendanceDocs = await attendanceCol
    .find({ swimmerId: swimmer.id })
    .sort({ date: 1 })
    .toArray();

  const records: AttendanceRecord[] = attendanceDocs.map((d) => ({
    id: d._id.toString(),
    swimmerId: d.swimmerId as string,
    date: d.date as string,
    status: d.status as AttendanceRecord['status'],
  }));

  return NextResponse.json({ swimmer, records });
}