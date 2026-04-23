import { NextRequest, NextResponse } from 'next/server';
import { parsePolicyPDF, parsePolicyImage } from '@/lib/policy-parser';

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    let buffer: Buffer;
    let fileType: string;

    if (contentType.includes('application/json')) {
      const { url } = await req.json();
      if (!url) return NextResponse.json({ error: 'No URL provided' }, { status: 400 });
      
      if (url.startsWith('data:')) {
        // Handle Data URI (Base64)
        const match = url.match(/^data:([^;]+);base64,(.+)$/);
        if (!match) return NextResponse.json({ error: 'Invalid Data URI format' }, { status: 400 });
        
        fileType = match[1];
        buffer = Buffer.from(match[2], 'base64');
      } else if (url.startsWith('http')) {
        // Handle Web URL
        try {
          const response = await fetch(url);
          if (!response.ok) return NextResponse.json({ error: 'Failed to reach the URL. Please check the link.' }, { status: 400 });
          
          buffer = Buffer.from(await response.arrayBuffer());
          fileType = response.headers.get('content-type') || '';
        } catch (fError) {
          return NextResponse.json({ error: 'Network error fetching the URL.' }, { status: 400 });
        }
      } else {
        return NextResponse.json({ error: 'Please provide a valid web link (http/https) or a Data URI. For local files, please use the drag-and-drop box above.' }, { status: 400 });
      }
    } else {
      const formData = await req.formData();
      const file = formData.get('file') as File;
      if (!file) return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      
      buffer = Buffer.from(await file.arrayBuffer());
      fileType = file.type;
    }

    let data;
    if (fileType.startsWith('image/')) {
      data = await parsePolicyImage(buffer);
    } else {
      data = await parsePolicyPDF(buffer);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'System error processing document' }, { status: 500 });
  }
}
