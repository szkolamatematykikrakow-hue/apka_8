
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GameState, GameTurn } from './types';
import { checkApiConnectivity, generateTurn, generateImage, generateSpeech } from './services/geminiService';
import { turnManager } from './services/turnManager';
import { audioService } from './services/audioService';
import TerminalOutput from './components/TerminalOutput';
import EnergyBar from './components/EnergyBar';
import MiniMap from './components/MiniMap';
import SystemLogs from './components/SystemLogs';
import DiagnosticForm from './components/DiagnosticForm';
import EffectOverlay from './components/EffectOverlay';
import ReactiveBackground from './components/ReactiveBackground';
import UplinkIndicator from './components/UplinkIndicator';
import { Analytics } from './services/analytics';

const App: React.FC = () => {
  const [state, setState] = useState<GameState>({
    hp: 3, maxHp: 3, hintsRemaining: 1, score: 0, consecutiveCorrect: 0,
    difficultyLevel: 1, history: [], isGameOver: false, isVictory: false, isLoading: false,
    usedTaskIds: [],
  });

  const [input, setInput] = useState('');
  const [apiStatus, setApiStatus] = useState<'online' | 'fallback' | 'error' | 'connecting'>('connecting');
  const [hasHadError, setHasHadError] = useState(false);
  const [systemLogs, setSystemLogs] = useState<string[]>(["SYSTEM_BOOT: OS_DELTA_X"]);
  const [isSuccessFlash, setIsSuccessFlash] = useState(false);
  const [isErrorFlash, setIsErrorFlash] = useState(false);
  const [isDamageFlash, setIsDamageFlash] = useState(false);
  
  const [bufferedTurn, setBufferedTurn] = useState<GameTurn | null>(null);
  const isPrefetchingRef = useRef(false);
  const hasStartedRef = useRef(false);
  
  const currentStage = Math.floor(state.score / 10);

  // Tracks statistics per category for coloring and diagnostics
  const categoryStats = useMemo(() => {
    const stats: Record<string, { total: number, correct: number }> = {};
    
    // We iterate through the history to correlate user answers with assistant categories
    state.history.forEach((turn, index) => {
      if (turn.role === 'user' && index > 0) {
        const prevTurn = state.history[index - 1];
        if (prevTurn.role === 'assistant' && prevTurn.category) {
          const cat = prevTurn.category.toUpperCase();
          if (!stats[cat]) stats[cat] = { total: 0, correct: 0 };
          stats[cat].total += 1;
          if (turn.wasCorrect) stats[cat].correct += 1;
        }
      }
    });
    
    return stats;
  }, [state.history]);

  const categoryHistory = useMemo(() => {
    return state.history
      .filter(t => t.role === 'assistant' && t.category)
      .map(t => t.category as string);
  }, [state.history]);

  const addLog = (msg: string) => {
    setSystemLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 30));
  };

  const prefetchNextTurn = useCallback(async (currentHistory: GameTurn[], diff: number, usedIds: string[]) => {
    if (isPrefetchingRef.current) return;
    isPrefetchingRef.current = true;
    
    try {
      const next = await turnManager.fetchNextTurn(currentHistory, "PREFETCH", diff, usedIds, addLog);
      setBufferedTurn(next);
    } catch (e: any) {
      if (e.message === "QUOTA_EXCEEDED") {
        setHasHadError(true);
        setApiStatus('fallback');
      }
    } finally {
      isPrefetchingRef.current = false;
    }
  }, []);

  const startGame = useCallback(async () => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    
    setState(prev => ({ ...prev, isLoading: true }));
    addLog("INITIALIZING_CORE_SYSTEMS...");
    
    try {
      audioService.startAmbient();
      const isOnline = await Promise.race([
        checkApiConnectivity(),
        new Promise<boolean>((r) => setTimeout(() => r(false), 2000))
      ]);
      
      const status = isOnline ? 'online' : 'fallback';
      setApiStatus(status);
      turnManager.setApiOnline(isOnline);
      
      const newTurn = await turnManager.fetchNextTurn([], "Zacznij grę.", state.difficultyLevel, [], addLog);
      if (newTurn.speechData) audioService.playSpeech(newTurn.speechData);
      
      const newUsedIds = newTurn.taskId ? [newTurn.taskId] : [];
      setState(prev => ({
        ...prev,
        history: [{ role: 'system', content: "SYSTEM_INITIALIZED" }, newTurn],
        usedTaskIds: newUsedIds
      }));

      prefetchNextTurn([{ role: 'system', content: "SYSTEM_INITIALIZED" }, newTurn], state.difficultyLevel, newUsedIds);
      
    } catch (e: any) { 
      setHasHadError(true);
      setApiStatus('error');
      hasStartedRef.current = false;
      setTimeout(startGame, 3000);
    } finally { 
      setState(prev => ({ ...prev, isLoading: false })); 
    }
  }, [state.difficultyLevel, prefetchNextTurn]);

  useEffect(() => {
    startGame();
  }, [startGame]);

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    const playerAction = input.trim();
    if (!playerAction || state.isLoading || state.isGameOver) return;

    const currentTurn = state.history[state.history.length - 1];
    const isCorrect = playerAction.replace(',', '.') === currentTurn.correctAnswer?.toString().replace(',', '.');
    
    // Analytics
    if (currentTurn.category) {
      if (isCorrect) {
        Analytics.trackSuccess(currentTurn.category);
      } else {
        Analytics.trackFailure(currentTurn.category);
      }
    }
    
    const newHistory: GameTurn[] = [...state.history, { 
      role: 'user', 
      content: playerAction, 
      wasCorrect: isCorrect,
      correctAnswer: currentTurn.correctAnswer,
      hintText: currentTurn.hintText 
    }];
    setInput('');

    if (isCorrect) {
      audioService.playSuccess();
      setIsSuccessFlash(true);
      setTimeout(() => setIsSuccessFlash(false), 1200);
      addLog("AUTH_GRANTED: NODE_SYNCED");
    } else {
      audioService.playError();
      setIsErrorFlash(true);
      setTimeout(() => setIsErrorFlash(false), 1200); 
      addLog("AUTH_DENIED: SIGNAL_LOSS");
    }

    const newDifficulty = isCorrect 
      ? (state.consecutiveCorrect + 1 >= 2 && state.difficultyLevel < 5 ? state.difficultyLevel + 1 : state.difficultyLevel)
      : (state.difficultyLevel > 1 ? state.difficultyLevel - 1 : state.difficultyLevel);
    
    const newHp = isCorrect ? state.hp : state.hp - 1;
    const newScore = isCorrect ? state.score + 10 : state.score;

    if (newHp < state.hp) {
      audioService.playDamage();
      setIsDamageFlash(true);
      setTimeout(() => setIsDamageFlash(false), 1500);
    }

    if (newHp <= 0) {
      setState(prev => ({ ...prev, history: newHistory, hp: 0, isLoading: true }));
      addLog("CRITICAL_SYSTEM_FAILURE: TERMINATING...");
      
      try {
        const diagTurn = await turnManager.fetchNextTurn(newHistory, "FINAL_DIAGNOSTIC_REPORT", newDifficulty, state.usedTaskIds, addLog);
        setState(prev => ({ 
          ...prev, 
          isGameOver: true, 
          diagnosticFeedback: diagTurn.diagnosticFeedback, 
          isLoading: false 
        }));
      } catch (err) {
        addLog("SYNC_ERROR: EMERGENCY_DUMP_COMPLETE");
        setState(prev => ({ ...prev, isGameOver: true, isLoading: false }));
      }
      return;
    }

    if (bufferedTurn) {
      const nextTask = bufferedTurn;
      setBufferedTurn(null);
      if (nextTask.speechData) setTimeout(() => audioService.playSpeech(nextTask.speechData!), isCorrect ? 0 : 3500);

      const updatedUsedIds = nextTask.taskId ? [...state.usedTaskIds, nextTask.taskId] : state.usedTaskIds;
      setState(prev => ({ 
        ...prev, 
        hp: newHp, score: newScore, 
        consecutiveCorrect: isCorrect ? state.consecutiveCorrect + 1 : 0, 
        difficultyLevel: newDifficulty,
        isVictory: nextTask.isVictory || false,
        diagnosticFeedback: nextTask.diagnosticFeedback,
        history: [...newHistory, nextTask],
        usedTaskIds: updatedUsedIds
      }));

      prefetchNextTurn([...newHistory, nextTask], newDifficulty, updatedUsedIds);
      return;
    }

    setState(prev => ({ ...prev, hp: newHp, score: newScore, isLoading: true }));
    try {
      const nextTurn = await turnManager.fetchNextTurn(newHistory, isCorrect ? "Sukces." : "Błąd.", newDifficulty, state.usedTaskIds, addLog);
      if (nextTurn.speechData) setTimeout(() => audioService.playSpeech(nextTurn.speechData!), isCorrect ? 0 : 3500);

      const updatedUsedIds = nextTurn.taskId ? [...state.usedTaskIds, nextTurn.taskId] : state.usedTaskIds;
      setState(prev => ({
        ...prev, 
        isVictory: nextTurn.isVictory || false, 
        diagnosticFeedback: nextTurn.diagnosticFeedback,
        history: [...newHistory, nextTurn],
        usedTaskIds: updatedUsedIds,
        isLoading: false
      }));
      prefetchNextTurn([...newHistory, nextTurn], newDifficulty, updatedUsedIds);
    } catch (e: any) { 
      setHasHadError(true);
      setApiStatus(e.message === "QUOTA_EXCEEDED" ? 'fallback' : 'error');
      setState(prev => ({ ...prev, isLoading: false })); 
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#010208] text-cyan-50 font-fira transition-all">
      <ReactiveBackground />
      <EffectOverlay isSuccess={isSuccessFlash} isError={isErrorFlash} isLoading={state.isLoading} isDamage={isDamageFlash} />
      
      <div className={`w-full max-w-6xl h-[92vh] flex flex-col bg-slate-950/95 border-2 rounded-lg overflow-hidden relative z-10 flicker-container
        ${state.isGameOver ? 'border-red-600 shadow-2xl shadow-red-500/30' : 'border-cyan-500/40 shadow-xl shadow-cyan-500/10'}`}>
        
        <div className="bg-black/90 p-4 border-b border-cyan-900/50 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex flex-col gap-1">
              <h1 className="text-[10px] font-orbitron font-bold tracking-widest uppercase text-cyan-400">OPERACJA_DELTA | CORE_v2.5</h1>
              <UplinkIndicator status={apiStatus} hasHadError={hasHadError} />
            </div>
            <EnergyBar hp={state.hp} maxHp={state.maxHp} />
          </div>
          <div className="text-right">
            <p className="text-[8px] text-slate-500 font-orbitron tracking-widest">NEURAL_SCORE</p>
            <p className="font-bold font-orbitron text-xl text-cyan-400 leading-none">{state.score.toString().padStart(6, '0')}</p>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden relative">
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {(state.isGameOver || state.isVictory) && (
              <div className="absolute inset-0 bg-black/95 z-[60] p-4 overflow-y-auto custom-scrollbar animate-slideUp">
                 <div className="max-w-4xl mx-auto space-y-4 pb-8">
                   <header className="text-center">
                      <h2 className={`text-2xl md:text-3xl font-orbitron mb-1 uppercase tracking-[0.2em] font-bold ${state.isVictory ? 'text-green-400 drop-shadow-[0_0_10px_green]' : 'text-red-500 drop-shadow-[0_0_10px_red]'}`}>
                        {state.isVictory ? 'SYSTEM_SECURED' : 'CONNECTION_LOST'}
                      </h2>
                      <p className="text-cyan-800 font-orbitron text-[9px] tracking-widest uppercase">Ewaluacja parametrów kognitywnych</p>
                   </header>
                   
                   <DiagnosticForm score={state.score} diagnosticFeedback={state.diagnosticFeedback} categoryStats={categoryStats} onLog={addLog} />
                   
                   <div className="flex justify-center">
                     <button onClick={() => window.location.reload()} className="px-10 py-2 border-2 border-cyan-500 text-cyan-500 font-orbitron hover:bg-cyan-500 hover:text-black uppercase text-[10px] tracking-[0.4em] transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                        REBOOT_NEURAL_LINK
                     </button>
                   </div>
                 </div>
              </div>
            )}
            <TerminalOutput history={state.history} isLoading={state.isLoading} />
          </div>
          
          <div className="w-64 hidden lg:flex flex-col border-l border-cyan-900/30 p-4 bg-black/40 shrink-0">
            <div className="flex-1">
              <MiniMap 
                currentStage={currentStage} 
                isGameOver={state.isGameOver} 
                hp={state.hp} 
                isLoading={state.isLoading} 
                isSuccess={isSuccessFlash} 
                isError={isErrorFlash}
                categoryStats={categoryStats}
                categoryHistory={categoryHistory}
              />
            </div>
            <SystemLogs logs={systemLogs} />
          </div>
        </div>

        {!state.isGameOver && !state.isVictory && (
          <form onSubmit={handleAction} className="p-4 bg-black/90 border-t border-cyan-900/40 flex gap-4">
            <div className="flex-1 relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500 font-bold">&gt;</span>
              <input 
                type="text" value={input} onChange={(e) => setInput(e.target.value)} disabled={state.isLoading}
                placeholder={state.isLoading ? "DECRYPTING_PACKETS..." : "PODAJ KOD DOSTĘPU..."}
                className="w-full bg-cyan-950/10 border border-cyan-900/40 outline-none pl-8 pr-4 py-3 font-fira text-lg text-cyan-200 focus:border-cyan-500/50 transition-all placeholder:text-cyan-900"
                autoFocus
              />
            </div>
            <button type="submit" disabled={state.isLoading} className="px-10 font-orbitron font-bold border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500 hover:text-black transition-all disabled:opacity-30">
              EXECUTE
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default App;
