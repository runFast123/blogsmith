import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { verifyToken, verifyPassword, hashPassword, logActivity } from '@/lib/auth';
import { getSettingNumber } from '@/lib/settings';

export async function PATCH(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const auth = await verifyToken(token);
    if (!auth) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { name, currentPassword, newPassword } = await request.json();
    const ip =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';

    // Update name if provided
    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return NextResponse.json({ error: 'Name must be a non-empty string' }, { status: 400 });
      }
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run(
        name.trim(),
        auth.userId
      );
      logActivity(auth.userId, 'profile_updated', 'Name updated', ip);
    }

    // Update password if provided
    if (currentPassword && newPassword) {
      const user = db
        .prepare('SELECT password_hash FROM users WHERE id = ?')
        .get(auth.userId) as { password_hash: string } | undefined;

      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      const valid = await verifyPassword(currentPassword, user.password_hash);
      if (!valid) {
        return NextResponse.json(
          { error: 'Current password is incorrect' },
          { status: 400 }
        );
      }

      const minLen = getSettingNumber('min_password_length', 6);
      if (newPassword.length < minLen) {
        return NextResponse.json(
          { error: `New password must be at least ${minLen} characters` },
          { status: 400 }
        );
      }

      const hashed = await hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(
        hashed,
        auth.userId
      );
      logActivity(auth.userId, 'password_changed', 'Password updated', ip);
    }

    // Return updated user
    const updatedUser = db
      .prepare(
        'SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?'
      )
      .get(auth.userId);

    return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
