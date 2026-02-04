#!/usr/bin/env node
import http from 'node:http';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'node:fs';

// Load dotenv files if present. Try .env.local first, then env.local for compatibility.
if (fs.existsSync('.env.local')) dotenv.config({ path: '.env.local' });
else if (fs.existsSync('env.local')) dotenv.config({ path: 'env.local' });

const PORT = process.env.PORT || 3456;
const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
if (!apiKey) {
  console.error('Missing GEMINI_API_KEY in environment. Set it in .env.local or export it before running.');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function handleRequest(body) {
  const b = body || {};
  if (b?.type === 'ping') return { status: 200, body: { ok: true } };

  if (b?.type === 'generateTurn') {
    const { history = [], playerAction = '', difficultyLevel = 1, usedTaskIds = [] } = b.payload || {};
    const contents = [];
    const exclusionPrompt = usedTaskIds.length > 0 ? `\nLISTA ZUŻYTYCH TASK_ID: ${usedTaskIds.join(', ')}.` : '';

    if (history.length === 0) {
      contents.push({ role: 'user', parts: [{ text: `Zacznij nową grę. Poziom trudności: ${difficultyLevel}.${exclusionPrompt}` }] });
    } else {
      history.forEach((turn) => {
        const role = turn.role === 'assistant' ? 'model' : 'user';
        let contentText = (turn.content || "");
        if (turn.mathProblem) contentText += ` [Zadanie: ${turn.mathProblem}]`;
        if (turn.wasCorrect === false) contentText += ` [BŁĄD: Gracz podał ${turn.content}, oczekiwano ${turn.correctAnswer}. Hint: ${turn.hintText}]`;
        contents.push({ role, parts: [{ text: contentText }] });
      });
      if (playerAction) {
        contents.push({ role: 'user', parts: [{ text: `${playerAction}. Kontynuuj. Jeśli HP=0, wygeneruj finałową, bardzo szczegółową diagnozę poziomu wiedzy ósmoklasisty.` }] });
      }
    }

    const SYSTEM_INSTRUCTION = `
Jesteś Mistrzem Gry (GM) w cyberpunkowej grze RPG "Operacja Delta: Cyfrowy Labirynt".
MATEMATYKA: Poziom egzaminu ósmoklasisty CKE (Polska).

DYNAMIKA TRUDNOŚCI (Skala 1-5):
1: Arytmetyka, proste ułamki, procenty.
2: Potęgi, pierwiastki, notacja wykładnicza.
3: Równania liniowe, kąty, własności trójkątów.
4: Pola figur, prawdopodobieństwo, statystyka (średnia).
5: Bryły (objętość, pole), zadania tekstowe złożone, kombinatoryka.

KRYTYCZNE ZASADY KONSTRUKCJI ZADANIA:
1. TREŚĆ ZADANIA (mathProblem) MUSI SKŁADAĆ SIĘ Z CO NAJMNIEJ DWÓCH ZDAŃ.
2. NIE POWTARZAJ ZADAŃ. Używaj unikalnych taskId.
3. DIAGNOZA (diagnosticFeedback): Musi być niezwykle precyzyjna. 
   Gdy gra się kończy, przeanalizuj wszystkie odpowiedzi gracza. 
   Stwórz raport w formacie:
   [MOCNE STRONY]: (analiza poprawnych odpowiedzi)
   [SŁABE STRONY]: (precyzyjna analiza błędów - np. "mylenie kolejności działań przy potęgach")
   [REKOMENDACJE]: (konkretne tematy do powtórki z podstawy programowej).

ZASADY FABUŁY:
- Styl: Mroczny Cyberpunk, AI, neony. Odpowiadaj WYŁĄCZNIE w JSON.
`;

    // Helper: retry transient errors (e.g., model overloaded)
    async function withRetries(fn, attempts = 3, baseDelay = 500) {
      for (let i = 0; i < attempts; i++) {
        try { return await fn(); } catch (err) {
          const isLast = i === attempts - 1;
          // Log and decide whether to retry (we retry on network/server errors)
          console.warn(`Attempt ${i+1} failed: ${err && err.message ? err.message : err}. ${isLast ? 'No more retries.' : 'Retrying...'}`);
          if (isLast) throw err;
          await new Promise(r => setTimeout(r, baseDelay * Math.pow(2, i)));
        }
      }
    }

    const response = await withRetries(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            narrativeText: { type: Type.STRING },
            mathProblem: { type: Type.STRING },
            correctAnswer: { type: Type.STRING },
            hintText: { type: Type.STRING },
            isVictory: { type: Type.BOOLEAN },
            diagnosticFeedback: { type: Type.STRING },
            taskId: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ['narrativeText', 'mathProblem', 'correctAnswer', 'hintText', 'taskId', 'diagnosticFeedback']
        }
      }
    }), 3);

    return { status: 200, body: { text: response.text || '' } };
  }

  if (b?.type === 'generateImage') {
    const narrative = b.payload?.narrative || '';
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `Cyberpunk, terminal, cinematic: ${narrative}` }] },
      config: { imageConfig: { aspectRatio: '16:9' } }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return { status: 200, body: { data: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` } };
      }
    }
    return { status: 200, body: { data: null } };
  }

  if (b?.type === 'generateSpeech') {
    const text = b.payload?.text || '';
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-preview-tts',
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } }
      }
    });
    const audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return { status: 200, body: { data: audio || null } };
  }

  return { status: 400, body: { error: 'Unknown type' } };
}

const createServer = () => http.createServer(async (req, res) => {
  // Add permissive CORS headers for local development
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (req.method === 'OPTIONS' && req.url === '/gemini-proxy') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  if (req.url !== '/gemini-proxy') {
    res.writeHead(404, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  let body = '';
  for await (const chunk of req) body += chunk;
  let parsed = {};
  try { parsed = JSON.parse(body || '{}'); } catch (e) { parsed = {}; }

  try {
    const result = await handleRequest(parsed);
    res.writeHead(result.status, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify(result.body));
  } catch (err) {
    console.error('Local proxy error', err);
    res.writeHead(500, { 'Content-Type': 'application/json', ...corsHeaders });
    res.end(JSON.stringify({ error: String(err) }));
  }
});

async function startProxy() {
  const startPort = process.env.PORT ? parseInt(process.env.PORT, 10) : 3456;
  const endPort = process.env.PORT ? startPort : 3465;

  for (let p = startPort; p <= endPort; p++) {
    const server = createServer();
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(p, () => {
          server.removeAllListeners('error');
          resolve();
        });
      });

      const url = `http://localhost:${p}/gemini-proxy`;
      try {
        fs.writeFileSync('.local-proxy.url', url, 'utf8');
      } catch (e) { /* best-effort */ }

      console.log(`Local Gemini proxy listening on ${url} (pid=${process.pid})`);
      console.log(`Wrote .local-proxy.url with value: ${url}`);

      // Cleanup file on exit
      process.on('exit', () => { try { fs.unlinkSync('.local-proxy.url'); } catch (e) {} });

      return;
    } catch (err) {
      if (err && err.code === 'EADDRINUSE') {
        // try next port
        continue;
      }
      console.error('Failed to start proxy on port', p, err);
      process.exit(1);
    }
  }

  console.error('No available ports in range 3456-3465. Set PORT env var to choose one.');
  process.exit(1);
}

startProxy();
