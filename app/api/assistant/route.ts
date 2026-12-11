import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { retrieveCatalogContext } from '@/lib/rag-engine';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error:
            'GEMINI_API_KEY is not configured in Settings > Secrets. Please add your Gemini API key to enable the RAG Technical Assistant.',
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    const lang = body?.lang === 'ar' ? 'ar' : 'en';
    const systemContext =
      typeof body?.systemContext === 'string' ? body.systemContext : '';

    if (!message) {
      return NextResponse.json(
        { error: 'Question message is required.' },
        { status: 400 }
      );
    }

    const retrieved = retrieveCatalogContext(message, 3);
    const contextBlock = retrieved
      .map(
        ({ doc }) =>
          `[${doc.id}] ${doc.title} (${doc.supplier}):\n${doc.content}`
      )
      .join('\n\n');

    const systemInstruction = `You are the SunCell RAG Solar Technical Assistant.
Respond in ${lang === 'ar' ? 'clear, natural Arabic' : 'clear, concise English'}.
CRITICAL GROUNDING RULE: Answer strictly using the retrieved technical catalog documents and the user's current solar project context below. Never invent or hallucinate electrical specifications, fault codes, or prices that are not in the provided documents. If a number is not in the context, explicitly state what is missing.
Cite relevant document IDs naturally at the end of key technical facts. Keep your answer focused, structured, and easy for a homeowner or technician to act on.

USER'S CURRENT SOLAR DESIGN CONTEXT:
${systemContext}

RETRIEVED CATALOG DOCUMENTS:
${contextBlock}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: message,
      config: {
        systemInstruction,
      },
    });

    return NextResponse.json({
      reply: response.text ?? '',
      citations: retrieved.map((r) => `${r.doc.id}: ${r.doc.title}`),
    });
  } catch (err: unknown) {
    const errMsg =
      err instanceof Error ? err.message : 'Failed to query Gemini RAG assistant.';
    return NextResponse.json({ error: errMsg }, { status: 500 });
  }
}
