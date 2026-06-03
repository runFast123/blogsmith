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

    const period = request.nextUrl.searchParams.get('period') || 'all';

    let dateFilter = '';
    switch (period) {
      case 'today':
        dateFilter = "AND date(ul.created_at) = date('now')";
        break;
      case 'week':
        dateFilter = "AND ul.created_at >= datetime('now', '-7 days')";
        break;
      case 'month':
        dateFilter = "AND ul.created_at >= datetime('now', '-30 days')";
        break;
      default:
        dateFilter = '';
    }

    // Total generations
    const totalRow = db
      .prepare(`SELECT COUNT(*) as count FROM usage_log ul WHERE 1=1 ${dateFilter}`)
      .get() as { count: number };
    const totalGenerations = totalRow.count;

    // Average duration
    const avgRow = db
      .prepare(`SELECT AVG(duration_ms) as avg FROM usage_log ul WHERE 1=1 ${dateFilter}`)
      .get() as { avg: number | null };
    const avgDuration = Math.round(avgRow.avg || 0);

    // By model
    const byModel = db
      .prepare(
        `SELECT model, COUNT(*) as count FROM usage_log ul WHERE 1=1 ${dateFilter} GROUP BY model ORDER BY count DESC`
      )
      .all() as { model: string; count: number }[];

    // By day
    const byDay = db
      .prepare(
        `SELECT date(created_at) as date, COUNT(*) as count FROM usage_log ul WHERE 1=1 ${dateFilter} GROUP BY date(created_at) ORDER BY date ASC`
      )
      .all() as { date: string; count: number }[];

    // By input type
    const inputTypeRows = db
      .prepare(
        `SELECT input_type, COUNT(*) as count FROM usage_log ul WHERE 1=1 ${dateFilter} GROUP BY input_type`
      )
      .all() as { input_type: string; count: number }[];

    const byInputType = { text: 0, screenshot: 0 };
    for (const row of inputTypeRows) {
      if (row.input_type === 'text') byInputType.text = row.count;
      else if (row.input_type === 'screenshot') byInputType.screenshot = row.count;
    }

    // Top users
    const topUsers = db
      .prepare(
        `SELECT u.name, u.email, COUNT(*) as count
         FROM usage_log ul
         JOIN users u ON ul.user_id = u.id
         WHERE 1=1 ${dateFilter}
         GROUP BY ul.user_id
         ORDER BY count DESC
         LIMIT 10`
      )
      .all() as { name: string; email: string; count: number }[];

    return NextResponse.json({
      totalGenerations,
      avgDuration,
      byModel,
      byDay,
      byInputType,
      topUsers,
    });
  } catch (error) {
    console.error('Admin usage error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
