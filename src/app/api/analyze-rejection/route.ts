import { NextRequest, NextResponse } from 'next/server';
import { analyzeRejectionImage } from '@/lib/rejection-analyzer';

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json(); // base64 image

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const analysis = await analyzeRejectionImage(image);
    return NextResponse.json(analysis);
  } catch (error) {
    console.error('OCR Processing error:', error);
    return NextResponse.json({ error: 'Failed to process image' }, { status: 500 });
  }
}
