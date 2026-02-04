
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

// Allow overriding the proxy URL in development via Vite env var VITE_GEMINI_PROXY_URL
// Example in .env.local: VITE_GEMINI_PROXY_URL=http://localhost:3456/gemini-proxy
const NETLIFY_ENDPOINT = (import.meta.env.VITE_GEMINI_PROXY_URL as string) || '/.netlify/functions/gemini-proxy';

export async function checkApiConnectivity(): Promise<boolean> {
  try {
    const resp = await fetch(NETLIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'ping' })
    });
    if (!resp.ok) return false;
    const data = await resp.json();
    return !!data?.ok;
  } catch (e) { return false; }
}

export async function generateTurn(history: GameTurn[], playerAction: string, difficultyLevel: number, usedTaskIds: string[]): Promise<GeminiResponse> {
  try {
    const resp = await fetch(NETLIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'generateTurn', payload: { history, playerAction, difficultyLevel, usedTaskIds } })
    });
    if (!resp.ok) return LOCAL_DATABASE[0];
    const data = await resp.json();
    const text = data?.text || '';
    if (!text) return LOCAL_DATABASE[0];
    return JSON.parse(text.trim());
  } catch (error: any) {
    if (error?.message?.includes('429') || error?.status === 'RESOURCE_EXHAUSTED') {
      throw new Error('QUOTA_EXCEEDED');
    }
    return LOCAL_DATABASE[0];
  }
}

export async function generateImage(narrative: string): Promise<string | undefined> {
  try {
    const resp = await fetch(NETLIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'generateImage', payload: { narrative } })
    });
    if (!resp.ok) return undefined;
    const data = await resp.json();
    return data?.data;
  } catch (error) { return undefined; }
}

export async function generateSpeech(text: string): Promise<string | undefined> {
  try {
    const resp = await fetch(NETLIFY_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'generateSpeech', payload: { text } })
    });
    if (!resp.ok) return undefined;
    const data = await resp.json();
    return data?.data;
  } catch (error) { return undefined; }
}
