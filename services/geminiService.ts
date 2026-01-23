
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { GeminiResponse, GameTurn } from "../types";

const LOCAL_DATABASE: GeminiResponse[] = [
  {
    narrativeText: "Systemy Delta przechodzą w tryb awaryjny. Musisz zsynchronizować zegar systemowy, aby uniknąć desynchronizacji bazy danych.",
    mathProblem: "Oblicz: 3^2 + 4^2 - 5^2. Wynik wprowadź jako sumę kontrolną dla procesora głównego.",
    correctAnswer: "0",
    hintText: "Zastosuj kolejność wykonywania działań: najpierw potęgi (9, 16, 25), potem dodawanie i odejmowanie.",
    taskId: "static_start_01"
  }
];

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

function getAI() {
  const apiKey = import.meta.env.VITE_API_KEY;
  if (!apiKey) return null;
  // Initialize the GoogleGenAI instance with the provided API key.
  return new GoogleGenAI({ apiKey });
}

export async function checkApiConnectivity(): Promise<boolean> {
  const ai = getAI();
  if (!ai) return false;
  const timeoutPromise = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 2000));
  const apiPromise = (async () => {
    try {
      // Removing maxOutputTokens: 1 as it can cause empty responses in Gemini 3 models due to thinking token consumption.
      await ai.models.generateContent({ 
        model: "gemini-3-flash-preview", 
        contents: "ping" 
      });
      return true;
    } catch (e) { return false; }
  })();
  return Promise.race([apiPromise, timeoutPromise]);
}

export async function generateTurn(history: GameTurn[], playerAction: string, difficultyLevel: number, usedTaskIds: string[]): Promise<GeminiResponse> {
  const ai = getAI();
  if (!ai) return LOCAL_DATABASE[0];

  const contents: any[] = [];
  const exclusionPrompt = usedTaskIds.length > 0 ? `\nLISTA ZUŻYTYCH TASK_ID: ${usedTaskIds.join(', ')}.` : "";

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

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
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
          required: ["narrativeText", "mathProblem", "correctAnswer", "hintText", "taskId", "diagnosticFeedback"]
        }
      }
    });
    // Accessing the text property directly from the response object.
    const text = response.text || "";
    return JSON.parse(text.trim());
  } catch (error: any) { 
    if (error?.message?.includes('429') || error?.status === 'RESOURCE_EXHAUSTED') {
      throw new Error("QUOTA_EXCEEDED");
    }
    return LOCAL_DATABASE[0]; 
  }
}

export async function generateImage(narrative: string): Promise<string | undefined> {
  const ai = getAI();
  if (!ai) return undefined;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `Cyberpunk, terminal, cinematic: ${narrative}` }] },
      config: { imageConfig: { aspectRatio: "16:9" } }
    });
    // Iterate through candidates and parts to find the inline image data.
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return undefined;
  } catch (error) { return undefined; }
}

export async function generateSpeech(text: string): Promise<string | undefined> {
  const ai = getAI();
  if (!ai) return undefined;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } },
      },
    });
    // Extracting audio base64 data from the first part of the first candidate.
    return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  } catch (error) { return undefined; }
}
