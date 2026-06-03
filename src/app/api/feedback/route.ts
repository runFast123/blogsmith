import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken, logActivity } from '@/lib/auth';

async function getAuthUser(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const { type, title, message } = await request.json();

    // Validate fields
    if (!type || !['bug', 'suggestion', 'improvement'].includes(type)) {
      return NextResponse.json(
        { error: 'Type must be one of: bug, suggestion, improvement' },
        { status: 400 }
      );
    }

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const result = db
      .prepare(
        'INSERT INTO feedback (user_id, type, title, message) VALUES (?, ?, ?, ?)'
      )
      .run(auth.userId, type, title.trim(), message.trim());

    const feedback = db
      .prepare('SELECT * FROM feedback WHERE id = ?')
      .get(result.lastInsertRowid) as any;

    // Log activity
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    logActivity(auth.userId, 'feedback_submitted', `Submitted ${type}: ${title}`, ip);

    return NextResponse.json({ feedback }, { status: 201 });
  } catch (error) {
    console.error('Feedback POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthUser(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const feedback = db
      .prepare(
        'SELECT * FROM feedback WHERE user_id = ? ORDER BY created_at DESC'
      )
      .all(auth.userId);

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Feedback GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
