import { NextResponse } from 'next/server';
import clientPromise, { dbName } from '@/lib/mongodb';
import type { AttendanceRecord } from '@/types/attendance';

export async function POST(req: Request) {
  const { swimmerId, date, status } = await req.json();

  if (!swimmerId || !date || !status) {
    return new NextResponse('Missing swimmerId/date/status', { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db(dbName);
  const attendanceCol = db.collection('attendance');

  const existing = await attendanceCol.findOne({ swimmerId, date });

  let doc;

  if (existing) {
    await attendanceCol.updateOne(
      { _id: existing._id },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      }
    );
    doc = { ...existing, status };
  } else {
    const insertRes = await attendanceCol.insertOne({
      swimmerId,
      date,
      status,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    doc = {
      _id: insertRes.insertedId,
      swimmerId,
      date,
      status,
    };
  }

  const record: AttendanceRecord = {
    id: doc._id.toString(),
    swimmerId: swimmerId as string,
    date: date as string,
    status: doc.status as AttendanceRecord['status'],
  };

  return NextResponse.json({ record });
}