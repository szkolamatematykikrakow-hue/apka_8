
import { GameTurn, GeminiResponse } from "../types";
import { generateTurn, generateImage, generateSpeech } from "./geminiService";
import { selectUniqueTask } from "./taskSelector";

class TurnManager {
  private apiOnline: boolean = true;

  setApiOnline(status: boolean) {
    this.apiOnline = status;
  }

  async fetchNextTurn(
    history: GameTurn[],
    actionLabel: string,
    difficulty: number,
    usedTaskIds: string[],
    onLog?: (msg: string) => void
  ): Promise<GameTurn> {
    onLog?.("SCANNING_LOGIC_CHANNELS...");
    
    const apiPromise = generateTurn(history, actionLabel, difficulty, usedTaskIds);
    const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 4500));

    let response: GeminiResponse | null = null;
    
    try {
      response = await Promise.race([apiPromise, timeoutPromise]);
    } catch (e) {
      onLog?.("API_UPLINK_FAILURE: SWITCHING_TO_LOCAL_CACHE");
    }

    // Uniqueness check for API responses
    if (!response || usedTaskIds.includes(response.taskId || "")) {
      onLog?.("REDUNDANCY_OR_TIMEOUT: INITIATING_LOCAL_SELECTOR");
      response = selectUniqueTask(difficulty, usedTaskIds);
    } else {
      onLog?.("NEURAL_SYNC_SUCCESS");
    }

    const imagePromise = (this.apiOnline && !response.isVictory) 
      ? generateImage(response.narrativeText) 
      : Promise.resolve(undefined);

    const speechPromise = this.apiOnline 
      ? generateSpeech(response.narrativeText) 
      : Promise.resolve(undefined);

    const [imageUrl, speechData] = await Promise.all([imagePromise, speechPromise]);
    
    if (imageUrl) onLog?.("VISUAL_SYNC_COMPLETE");
    if (speechData) onLog?.("AUDIO_BUFFER_READY");

    return {
      role: 'assistant',
      content: response.narrativeText,
      mathProblem: response.mathProblem,
      correctAnswer: response.correctAnswer,
      hintText: response.hintText,
      isVictory: response.isVictory,
      diagnosticFeedback: response.diagnosticFeedback,
      taskId: response.taskId || `GEN_${Date.now()}`,
      category: response.category?.toUpperCase(),
      imageUrl,
      speechData
    };
  }
}

export const turnManager = new TurnManager();
