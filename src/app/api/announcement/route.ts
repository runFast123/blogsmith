import { NextResponse } from 'next/server';
import { getSetting } from '@/lib/settings';

export async function GET() {
  try {
    const active = getSetting('announcement_active') === 'true';
    const text = getSetting('announcement_text');
    const type = getSetting('announcement_type') || 'info';

    return NextResponse.json({ active, text, type });
  } catch (error) {
    console.error('Announcement GET error:', error);
    return NextResponse.json(
      { active: false, text: '', type: 'info' },
      { status: 500 }
    );
  }
}
