import { NextResponse } from 'next/server';
import { clearAuthSession } from '@/lib/auth/auth';

export async function POST() {
  await clearAuthSession();
  return NextResponse.json({ success: true });
}
