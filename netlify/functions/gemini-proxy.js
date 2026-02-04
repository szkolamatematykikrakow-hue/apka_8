import { GoogleGenAI, Type, Modality } from '@google/genai';

export const handler = async (event) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
    if (!apiKey) {
      return { statusCode: 500, body: JSON.stringify({ error: 'Missing GEMINI_API_KEY on server' }) };
    }

    const ai = new GoogleGenAI({ apiKey });

    if (body?.type === 'ping') {
      return { statusCode: 200, body: JSON.stringify({ ok: true }) };
    }

    if (body?.type === 'generateTurn') {
      const { history = [], playerAction = '', difficultyLevel = 1, usedTaskIds = [] } = body.payload || {};

      // Recreate the same input building logic as in frontend service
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

      const response = await ai.models.generateContent({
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
      });

      const text = response.text || '';
      return { statusCode: 200, body: JSON.stringify({ text: text }) };
    }

    if (body?.type === 'generateImage') {
      const narrative = body.payload?.narrative || '';
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: `Cyberpunk, terminal, cinematic: ${narrative}` }] },
        config: { imageConfig: { aspectRatio: '16:9' } }
      });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          return { statusCode: 200, body: JSON.stringify({ data: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}` }) };
        }
      }
      return { statusCode: 200, body: JSON.stringify({ data: null }) };
    }

    if (body?.type === 'generateSpeech') {
      const text = body.payload?.text || '';
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-preview-tts',
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } }
        }
      });
      const audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      return { statusCode: 200, body: JSON.stringify({ data: audio || null }) };
    }

    return { statusCode: 400, body: JSON.stringify({ error: 'Unknown type' }) };
  } catch (err) {
    console.error('Netlify function error', err);
    return { statusCode: 500, body: JSON.stringify({ error: String(err) }) };
  }
};