import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = {};
    
    if (body.content) updateData.content = body.content;
    if (body.category) updateData.category = body.category;
    if (body.role) updateData.role = body.role;
    if (body.level) updateData.level = body.level;
    if (body.type) updateData.type = body.type;
    if (body.difficulty) updateData.difficulty = body.difficulty;
    if (body.hints !== undefined) updateData.hints = body.hints ? JSON.stringify(body.hints) : null;
    if (body.sampleAnswer !== undefined) updateData.sampleAnswer = body.sampleAnswer || null;
    if (body.isActive !== undefined) updateData.isActive = body.isActive;

    const question = await prisma.question.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, question });
  } catch (error) {
    console.error('Error updating question:', error);
    return NextResponse.json({ error: 'Failed to update question' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.question.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting question:', error);
    return NextResponse.json({ error: 'Failed to delete question' }, { status: 500 });
  }
}
