import { NextResponse } from 'next/server';
import clientPromise, { dbName } from '@/lib/mongodb';
import type { Swimmer } from '@/types/attendance';

// GET /api/admin/swimmers  -> list all swimmers
export async function GET() {
  const client = await clientPromise;
  const db = client.db(dbName);

  const swimmersCol = db.collection('swimmers');
  const docs = await swimmersCol.find({}).sort({ name: 1 }).toArray();

  const swimmers: Swimmer[] = docs.map((d) => ({
    id: d._id.toString(),
    name: d.name as string,
  }));

  return NextResponse.json({ swimmers });
}

// POST /api/admin/swimmers  -> create a new swimmer
// body: { name: string }
export async function POST(req: Request) {
  const { name } = await req.json();

  if (!name || typeof name !== 'string' || !name.trim()) {
    return new NextResponse('Invalid name', { status: 400 });
  }

  const trimmed = name.trim();

  const client = await clientPromise;
  const db = client.db(dbName);
  const swimmersCol = db.collection('swimmers');

  // Optional: avoid exact duplicates (case-insensitive)
  const existing = await swimmersCol.findOne({
    name: { $regex: `^${trimmed}$`, $options: 'i' },
  });

  if (existing) {
    return new NextResponse('A swimmer with that name already exists.', {
      status: 409,
    });
  }

  const res = await swimmersCol.insertOne({
    name: trimmed,
    createdAt: new Date(),
  });

  const swimmer: Swimmer = {
    id: res.insertedId.toString(),
    name: trimmed,
  };

  return NextResponse.json({ swimmer }, { status: 201 });
}