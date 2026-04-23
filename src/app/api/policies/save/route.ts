import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { insurer, planName, sumInsured, rawText, userId } = data;

    // Create a temporary user if none exists (for demo purposes)
    let finalUserId = userId;
    if (!finalUserId) {
      const demoUser = await prisma.user.upsert({
        where: { email: 'demo@healthassist.in' },
        update: {},
        create: {
          email: 'demo@healthassist.in',
          name: 'Demo User',
        },
      });
      finalUserId = demoUser.id;
    }

    const policy = await prisma.policy.create({
      data: {
        insurer: insurer || 'Unknown Insurer',
        planName: planName || 'Standard Plan',
        sumInsured: Number(sumInsured) || 0,
        rawText: rawText || '',
        userId: finalUserId,
      },
    });

    return NextResponse.json({ success: true, id: policy.id });
  } catch (error: any) {
    console.error('Database Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
