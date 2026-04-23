import { NextRequest, NextResponse } from 'next/server';
import { analyzePolicyWithAI } from '@/lib/ai-engine';

export async function POST(req: NextRequest) {
  try {
    const { text, query } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No policy text provided' }, { status: 400 });
    }

    const answer = await analyzePolicyWithAI(text, query || "Summarize this policy.");
    return NextResponse.json({ answer });
  } catch (error) {
    console.error('AI Processing error:', error);
    return NextResponse.json({ error: 'Failed to process with AI' }, { status: 500 });
  }
}
