import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get all responses for this session
    const responses = await prisma.response.findMany({
      where: { sessionId: id },
    });

    // Calculate average score
    const scoredResponses = responses.filter((r) => r.score !== null);
    const averageScore = scoredResponses.length > 0
      ? scoredResponses.reduce((sum, r) => sum + (r.score ?? 0), 0) / scoredResponses.length
      : null;

    // Update session status
    const updatedSession = await prisma.interviewSession.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        totalScore: averageScore,
      },
    });

    // Update user progress
    const existingProgress = await prisma.userProgress.findUnique({
      where: { userId: session.user.id },
    });

    if (existingProgress) {
      // Calculate new streak
      const today = new Date();
      const lastPractice = existingProgress.lastPracticeDate;
      let newStreak = existingProgress.streak;

      if (lastPractice) {
        const diffTime = Math.abs(today.getTime() - lastPractice.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          newStreak = existingProgress.streak + 1;
        } else if (diffDays > 1) {
          newStreak = 1;
        }
      } else {
        newStreak = 1;
      }

      // Calculate new average score
      const totalSessions = existingProgress.totalSessions + 1;
      const totalQuestions = existingProgress.totalQuestions + responses.length;
      const newAverageScore = existingProgress.averageScore === 0
        ? (averageScore ?? 0)
        : ((existingProgress.averageScore * existingProgress.totalSessions) + (averageScore ?? 0)) / totalSessions;

      await prisma.userProgress.update({
        where: { userId: session.user.id },
        data: {
          totalSessions,
          totalQuestions,
          averageScore: newAverageScore,
          streak: newStreak,
          longestStreak: Math.max(existingProgress.longestStreak, newStreak),
          lastPracticeDate: new Date(),
        },
      });

      // Award badges based on milestones
      if (totalSessions === 1) {
        await prisma.badge.create({
          data: {
            userId: session.user.id,
            name: 'First Steps',
            description: 'Completed your first interview session',
            icon: '🎯',
          },
        });
      }

      if (totalSessions === 10) {
        await prisma.badge.create({
          data: {
            userId: session.user.id,
            name: 'Practice Makes Perfect',
            description: 'Completed 10 interview sessions',
            icon: '🏆',
          },
        });
      }

      if (newStreak === 7) {
        await prisma.badge.create({
          data: {
            userId: session.user.id,
            name: 'Week Warrior',
            description: '7-day practice streak',
            icon: '🔥',
          },
        });
      }

      if (averageScore && averageScore >= 90) {
        await prisma.badge.create({
          data: {
            userId: session.user.id,
            name: 'Top Performer',
            description: 'Scored 90+ on an interview',
            icon: '⭐',
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      session: {
        id: updatedSession.id,
        totalScore: updatedSession.totalScore,
        completedAt: updatedSession.completedAt,
      },
    });
  } catch (error) {
    console.error('Error completing session:', error);
    return NextResponse.json(
      { error: 'Failed to complete session' },
      { status: 500 }
    );
  }
}
