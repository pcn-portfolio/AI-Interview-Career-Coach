import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { InterviewType, InterviewRole, ExperienceLevel } from '@prisma/client';
import { z } from 'zod';

const createSessionSchema = z.object({
  type: z.enum(['TECHNICAL', 'BEHAVIORAL', 'SYSTEM_DESIGN']),
  role: z.enum(['FRONTEND', 'BACKEND', 'FULLSTACK', 'DEVOPS', 'DATA_SCIENCE', 'PRODUCT', 'GENERAL']),
  level: z.enum(['JUNIOR', 'MID', 'SENIOR']),
  questionCount: z.number().min(3).max(15),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = createSessionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input data' },
        { status: 400 }
      );
    }

    const { type, role, level, questionCount } = result.data;

    // Get random questions matching criteria
    const questions = await prisma.question.findMany({
      where: {
        type: type as InterviewType,
        role: role as InterviewRole,
        level: level as ExperienceLevel,
        isActive: true,
      },
      take: questionCount,
      orderBy: { createdAt: 'asc' }, // Can be changed to random
    });

    // If not enough questions, get additional questions with matching type only
    if (questions.length < questionCount) {
      const additionalQuestions = await prisma.question.findMany({
        where: {
          type: type as InterviewType,
          isActive: true,
          id: { notIn: questions.map((q) => q.id) },
        },
        take: questionCount - questions.length,
      });
      questions.push(...additionalQuestions);
    }

    // Create interview session
    const interviewSession = await prisma.interviewSession.create({
      data: {
        userId: session.user.id,
        type: type as InterviewType,
        role: role as InterviewRole,
        level: level as ExperienceLevel,
        status: 'IN_PROGRESS',
      },
    });

    return NextResponse.json({
      sessionId: interviewSession.id,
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
    });
  } catch (error) {
    console.error('Error creating interview session:', error);
    return NextResponse.json(
      { error: 'Failed to create interview session' },
      { status: 500 }
    );
  }
}
