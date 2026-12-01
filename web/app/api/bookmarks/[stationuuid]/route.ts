import { NextResponse } from 'next/server';

const serviceUrl = process.env.BOOKMARKS_API_URL ?? 'http://localhost:8080';

export async function DELETE(_request: Request, context: { params: Promise<{ stationuuid: string }> }) {
  try {
    const { stationuuid } = await context.params;
    const response = await fetch(`${serviceUrl}/bookmarks/${encodeURIComponent(stationuuid)}`, { method: 'DELETE' });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: 'Bookmark service unavailable' }, { status: 502 });
  }
}
