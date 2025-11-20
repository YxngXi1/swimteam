import { NextResponse } from 'next/server';
import clientPromise, { dbName } from '@/lib/mongodb';
import type { AttendanceRecord } from '@/types/attendance';

export async function POST(req: Request) {
  const { date } = await req.json();

  if (!date || typeof date !== 'string') {
    return new NextResponse('Missing or invalid "date"', { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(dbName);

  const swimmersCol = db.collection('swimmers');
  const attendanceCol = db.collection('attendance');

  const swimmers = await swimmersCol.find({}).toArray();

  if (swimmers.length) {
    const bulkOps = swimmers.map((sw) => ({
      updateOne: {
        filter: { swimmerId: sw._id.toString(), date },
        update: {
          $setOnInsert: {
            swimmerId: sw._id.toString(),
            date,
            status: 'P',
            createdAt: new Date(),
          },
          $set: { updatedAt: new Date() },
        },
        upsert: true,
      },
    }));

    await attendanceCol.bulkWrite(bulkOps);
  }

  const attendanceDocs = await attendanceCol.find({}).toArray();
  const attendance: AttendanceRecord[] = attendanceDocs.map((d) => ({
    id: d._id.toString(),
    swimmerId: d.swimmerId as string,
    date: d.date as string,
    status: d.status as AttendanceRecord['status'],
  }));

  return NextResponse.json({ attendance });
}