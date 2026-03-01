import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    // Fetch recent sessions
    const sessions = await prisma.interviewSession.findMany({
      where: { userId: session.user.id },
      orderBy: { startedAt: 'desc' },
      take: limit,
      include: {
        responses: {
          where: { score: { not: null } },
          select: { score: true },
        },
      },
    });

    // Get score history for the last 10 completed sessions
    const completedSessions = await prisma.interviewSession.findMany({
      where: {
        userId: session.user.id,
        status: 'COMPLETED',
        totalScore: { not: null },
      },
      orderBy: { completedAt: 'desc' },
      take: 10,
      select: {
        completedAt: true,
        totalScore: true,
      },
    });

    const scoreHistory = completedSessions
      .filter((s) => s.totalScore !== null)
      .map((s) => ({
        date: s.completedAt!.toISOString(),
        score: s.totalScore!,
      }))
      .reverse();

    return NextResponse.json({
      sessions: sessions.map((s) => ({
        id: s.id,
        type: s.type,
        role: s.role,
        level: s.level,
        status: s.status,
        totalScore: s.totalScore,
        startedAt: s.startedAt,
        completedAt: s.completedAt,
      })),
      scoreHistory,
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}
