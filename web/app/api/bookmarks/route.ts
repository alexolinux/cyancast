import { NextResponse } from 'next/server';

const serviceUrl = process.env.BOOKMARKS_API_URL ?? 'http://localhost:8080';

export async function GET() {
  try {
    const response = await fetch(`${serviceUrl}/bookmarks`, { cache: 'no-store' });
    if (!response.ok) return NextResponse.json({ error: 'Bookmark service unavailable' }, { status: 502 });
    return NextResponse.json(await response.json());
  } catch {
    return NextResponse.json({ error: 'Bookmark service unavailable' }, { status: 502 });
  }
}

export async function POST(request: Request) {
  try {
    const response = await fetch(`${serviceUrl}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await request.json()),
    });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Bookmark service unavailable' }, { status: 502 });
  }
}
