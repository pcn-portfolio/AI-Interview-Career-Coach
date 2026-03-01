import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const interviewSession = await prisma.interviewSession.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        responses: true,
      },
    });

    if (!interviewSession) {
      // Return mock data for demo
      return NextResponse.json({
        id,
        type: 'BEHAVIORAL',
        role: 'GENERAL',
        level: 'MID',
        status: 'IN_PROGRESS',
        totalScore: null,
        startedAt: new Date().toISOString(),
        completedAt: null,
        questions: [
          {
            id: '1',
            content: 'Tell me about yourself and your background.',
            category: 'BEHAVIORAL',
            role: 'GENERAL',
            level: 'MID',
            type: 'BEHAVIORAL',
            difficulty: 1,
            hints: ['Start with your current role', 'Mention key achievements', 'Explain why you\'re interested in this position'],
            sampleAnswer: null,
          },
        ],
        responses: [],
      });
    }

    // Get questions for this session
    const questions = await prisma.question.findMany({
      where: {
        type: interviewSession.type,
        role: interviewSession.role,
        level: interviewSession.level,
        isActive: true,
      },
      take: 5,
    });

    return NextResponse.json({
      id: interviewSession.id,
      type: interviewSession.type,
      role: interviewSession.role,
      level: interviewSession.level,
      status: interviewSession.status,
      totalScore: interviewSession.totalScore,
      startedAt: interviewSession.startedAt,
      completedAt: interviewSession.completedAt,
      questions: questions.map((q) => ({
        id: q.id,
        content: q.content,
        category: q.category,
        role: q.role,
        level: q.level,
        type: q.type,
        difficulty: q.difficulty,
        hints: q.hints ? JSON.parse(q.hints) : null,
        sampleAnswer: q.sampleAnswer,
      })),
      responses: interviewSession.responses.map((r) => ({
        id: r.id,
        questionId: r.questionId,
        transcript: r.transcript,
        audioUrl: r.audioUrl,
        score: r.score,
        strengths: r.strengths ? JSON.parse(r.strengths) : [],
        weaknesses: r.weaknesses ? JSON.parse(r.weaknesses) : [],
        tips: r.tips ? JSON.parse(r.tips) : [],
        detailedFeedback: r.detailedFeedback,
        duration: r.duration,
      })),
    });
  } catch (error) {
    console.error('Error fetching interview session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}
