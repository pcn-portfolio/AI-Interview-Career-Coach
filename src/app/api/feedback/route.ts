import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import ZAI from 'z-ai-web-dev-sdk';
import { z } from 'zod';

const feedbackRequestSchema = z.object({
  transcript: z.string().min(10),
  question: z.string(),
  type: z.string(),
  role: z.string(),
  level: z.string(),
});

interface AIFeedback {
  score: number;
  strengths: string[];
  weaknesses: string[];
  tips: string[];
  detailedFeedback: string;
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = feedbackRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    const { transcript, question, type, role, level } = result.data;

    // Create prompt for interview feedback
    const systemPrompt = `You are an expert interview coach with extensive experience in ${type.toLowerCase()} interviews for ${role.toLowerCase()} positions. Your role is to provide constructive, detailed feedback on interview responses to help candidates improve.

Analyze the candidate's response considering:
1. Clarity and structure of the answer
2. Relevance to the question asked
3. Use of specific examples and details
4. Communication skills demonstrated
5. Technical accuracy (for technical questions)
6. Professional tone and confidence

For behavioral questions, evaluate using the STAR method (Situation, Task, Action, Result).
For technical questions, evaluate problem-solving approach, code quality, and explanation clarity.
For system design questions, evaluate scalability considerations, trade-offs, and communication.

IMPORTANT: You must respond with ONLY valid JSON, no additional text. Use this exact format:
{
  "score": <number 1-100>,
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "tips": ["<tip 1>", "<tip 2>", "<tip 3>"],
  "detailedFeedback": "<detailed paragraph explaining the feedback>"
}`;

    const userPrompt = `Interview Type: ${type}
Target Role: ${role}
Experience Level: ${level}

Question: "${question}"

Candidate's Response:
"${transcript}"

Provide detailed feedback on this interview response. Remember to respond with ONLY valid JSON.`;

    // Get AI feedback using z-ai-web-dev-sdk
    const zai = await ZAI.create();
    
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      thinking: { type: 'disabled' },
    });

    const aiResponse = completion.choices[0]?.message?.content;

    if (!aiResponse) {
      throw new Error('No response from AI');
    }

    // Parse JSON response
    let feedback: AIFeedback;
    try {
      // Extract JSON from response (in case there's extra text)
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        feedback = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse);
      // Provide default feedback if parsing fails
      feedback = {
        score: 70,
        strengths: ['Provided a response to the question'],
        weaknesses: ['Could not analyze response in detail'],
        tips: ['Practice answering questions more clearly', 'Use specific examples', 'Structure your response better'],
        detailedFeedback: 'We encountered an issue analyzing your response in detail. However, the key to a great interview response is to be clear, specific, and structured in your answers.',
      };
    }

    // Validate and sanitize feedback
    const sanitizedFeedback: AIFeedback = {
      score: Math.min(100, Math.max(1, Number(feedback.score) || 70)),
      strengths: Array.isArray(feedback.strengths) ? feedback.strengths.slice(0, 5) : ['Good effort'],
      weaknesses: Array.isArray(feedback.weaknesses) ? feedback.weaknesses.slice(0, 5) : ['Room for improvement'],
      tips: Array.isArray(feedback.tips) ? feedback.tips.slice(0, 5) : ['Practice more'],
      detailedFeedback: feedback.detailedFeedback || 'Continue practicing to improve your interview skills.',
    };

    return NextResponse.json({
      success: true,
      ...sanitizedFeedback,
    });
  } catch (error) {
    console.error('Feedback generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback' },
      { status: 500 }
    );
  }
}
