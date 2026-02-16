import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
// @ts-expect-error - pdf-parse types issue
import pdf from 'pdf-parse';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Extract text from PDF
    const pdfData = await pdf(buffer);
    const text = pdfData.text;

    if (!text || text.trim().length < 10) {
      return NextResponse.json({ error: '계약서 텍스트를 추출할 수 없습니다' }, { status: 400 });
    }

    // Analyze with GPT
    const prompt = `당신은 한국 계약법 전문 변호사입니다. 다음 계약서를 분석하여 JSON 형식으로 결과를 제공하세요:

계약서 내용:
${text.substring(0, 3000)}

다음 형식으로 응답하세요:
{
  "riskScore": 1-10 (위험도 점수),
  "summary": "핵심 내용 요약",
  "keyPoints": ["핵심 조항 1", "핵심 조항 2", ...],
  "risks": ["위험 요소 1", "위험 요소 2", ...],
  "benefits": ["유리한 조항 1", "유리한 조항 2", ...],
  "dates": ["중요 일자 1", "중요 일자 2", ...],
  "amounts": ["금액 관련 조항 1", "금액 관련 조항 2", ...]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(response.choices[0].message.content || '{}');

    return NextResponse.json({
      ...analysis,
      disclaimer: '본 분석은 AI에 의한 참고용 정보이며, 법률 자문이 아닙니다.'
    });

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: '계약서 분석 중 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
