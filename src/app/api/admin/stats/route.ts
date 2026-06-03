import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const auth = await verifyToken(token);
    if (!auth || auth.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Total users
    const totalUsers = (
      db.prepare('SELECT COUNT(*) as count FROM users').get() as any
    ).count;

    // Users registered today
    const newToday = (
      db
        .prepare(
          "SELECT COUNT(*) as count FROM users WHERE date(created_at) = date('now')"
        )
        .get() as any
    ).count;

    // Active users (with activity in last 24h)
    const activeUsers = (
      db
        .prepare(
          "SELECT COUNT(DISTINCT user_id) as count FROM activity_log WHERE created_at >= datetime('now', '-24 hours')"
        )
        .get() as any
    ).count;

    // Feedback counts by status
    const feedbackRows = db
      .prepare(
        'SELECT status, COUNT(*) as count FROM feedback GROUP BY status'
      )
      .all() as { status: string; count: number }[];

    const feedbackByStatus: Record<string, number> = {
      new: 0,
      reviewing: 0,
      resolved: 0,
      dismissed: 0,
    };

    let totalFeedback = 0;
    for (const row of feedbackRows) {
      feedbackByStatus[row.status] = row.count;
      totalFeedback += row.count;
    }

    const pendingFeedback = feedbackByStatus.new + feedbackByStatus.reviewing;
    const resolvedFeedback = feedbackByStatus.resolved;

    // Recent activity (last 20)
    const rawActivity = db
      .prepare(
        `SELECT al.id, al.action, al.details, al.created_at,
                u.name as user_name
         FROM activity_log al
         LEFT JOIN users u ON al.user_id = u.id
         ORDER BY al.created_at DESC
         LIMIT 20`
      )
      .all() as any[];

    const recentActivity = rawActivity.map((a) => ({
      id: String(a.id),
      userName: a.user_name || 'Unknown',
      action: a.action,
      details: a.details || '',
      timestamp: a.created_at,
    }));

    return NextResponse.json({
      totalUsers,
      newToday,
      activeUsers,
      totalFeedback,
      pendingFeedback,
      resolvedFeedback,
      feedbackByStatus,
      recentActivity,
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
