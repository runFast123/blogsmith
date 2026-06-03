import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { requireAdmin as requireAdminUser } from '@/lib/auth';

function requireAdmin(request: NextRequest) {
  return requireAdminUser(request.cookies.get('auth-token')?.value);
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const type = searchParams.get('type');

    let query = `
      SELECT f.*, u.name as user_name, u.email as user_email
      FROM feedback f
      LEFT JOIN users u ON f.user_id = u.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (status) {
      query += ' AND f.status = ?';
      params.push(status);
    }

    if (type) {
      query += ' AND f.type = ?';
      params.push(type);
    }

    query += ' ORDER BY f.created_at DESC';

    const feedback = db.prepare(query).all(...params);

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Admin feedback GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id, status, admin_note } = await request.json();

    if (!id || typeof id !== 'number') {
      return NextResponse.json(
        { error: 'Feedback id is required' },
        { status: 400 }
      );
    }

    if (status && !['new', 'reviewing', 'resolved', 'dismissed'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      );
    }

    // Build update dynamically
    const updates: string[] = [];
    const params: any[] = [];

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    if (admin_note !== undefined) {
      if (typeof admin_note !== 'string' || admin_note.length > 5000) {
        return NextResponse.json(
          { error: 'admin_note must be a string of at most 5000 characters' },
          { status: 400 }
        );
      }
      updates.push('admin_note = ?');
      params.push(admin_note);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }

    params.push(id);

    const updateResult = db.prepare(`UPDATE feedback SET ${updates.join(', ')} WHERE id = ?`).run(
      ...params
    );

    if (updateResult.changes === 0) {
      return NextResponse.json(
        { error: 'Feedback not found' },
        { status: 404 }
      );
    }

    const feedback = db
      .prepare(
        `SELECT f.*, u.name as user_name, u.email as user_email
         FROM feedback f
         LEFT JOIN users u ON f.user_id = u.id
         WHERE f.id = ?`
      )
      .get(id);

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Admin feedback PATCH error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
