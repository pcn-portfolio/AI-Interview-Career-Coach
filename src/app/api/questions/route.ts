import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const role = searchParams.get('role');
    const level = searchParams.get('level');

    const where: Record<string, unknown> = { isActive: true };
    
    if (type) where.type = type;
    if (role) where.role = role;
    if (level) where.level = level;

    const questions = await prisma.question.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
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
        isActive: q.isActive,
        createdAt: q.createdAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({ error: 'Failed to fetch questions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    const question = await prisma.question.create({
      data: {
        content: body.content,
        category: body.category,
        role: body.role,
        level: body.level,
        type: body.type,
        difficulty: body.difficulty || 2,
        hints: body.hints ? JSON.stringify(body.hints) : null,
        sampleAnswer: body.sampleAnswer || null,
        isActive: body.isActive ?? true,
      },
    });

    return NextResponse.json({ success: true, question });
  } catch (error) {
    console.error('Error creating question:', error);
    return NextResponse.json({ error: 'Failed to create question' }, { status: 500 });
  }
}
