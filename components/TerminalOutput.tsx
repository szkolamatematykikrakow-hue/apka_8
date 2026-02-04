
import React, { useEffect, useRef, useState } from 'react';
import { GameTurn } from '../types';
import { audioService } from '../services/audioService';

interface TerminalOutputProps {
  history: GameTurn[];
  isLoading: boolean;
}

const TerminalOutput: React.FC<TerminalOutputProps> = ({ history, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [history, isLoading]);

  const handleToggleSpeech = (turn: GameTurn, index: number) => {
    if (playingIndex === index) {
      audioService.stopSpeech();
      setPlayingIndex(null);
    } else if (turn.speechData) {
      audioService.playSpeech(turn.speechData);
      setPlayingIndex(index);
    }
  };

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-6 space-y-6 bg-black/20 border border-cyan-900/50 rounded-lg custom-scrollbar transition-all duration-300"
    >
      {history.map((turn, index) => {
        return (
          <div key={index} className={`animate-slideUp ${turn.role === 'user' ? 'text-cyan-400' : 'text-slate-200'}`}>
            {turn.role === 'user' ? (
              <div className="flex flex-col items-end">
                <div className={`flex items-start gap-3 p-3 border-r-4 text-right justify-end max-w-[80%] rounded-l-md shadow-lg transition-colors duration-300
                  ${turn.wasCorrect === false ? 'bg-red-950/20 border-red-600' : 'bg-cyan-950/10 border-cyan-500'}`}>
                  <p className="font-bold text-sm tracking-wide">{turn.content}</p>
                  <span className="font-bold font-orbitron text-[10px] mt-0.5">[{turn.wasCorrect === false ? 'ERROR' : 'USER'}]:</span>
                </div>
                
                {turn.wasCorrect === false && index > 0 && (
                  <div className="mt-3 mr-4 ml-8 p-4 bg-red-950/40 border-r-4 border-red-500 text-red-100 text-[11px] font-fira animate-sharpen-fast self-stretch text-right shadow-xl rounded-l-md">
                    <div className="flex justify-end items-center gap-2 mb-2 border-b border-red-500/20 pb-1">
                      <div className="w-2 h-2 bg-red-500 animate-pulse rounded-full" />
                      <span className="text-[8px] text-red-400 font-bold uppercase tracking-widest font-orbitron">RECOVERY_DATA:</span>
                    </div>
                    <p className="mb-2 leading-relaxed">
                      {history[index - 1].hintText || "Analiza błędu..."}
                    </p>
                    <div className="text-[9px] bg-red-600/30 px-2 py-1 inline-block border border-red-500/40">
                      EXPECTED_VAL: <span className="font-bold text-white">{history[index - 1].correctAnswer}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-3 relative">
                  <span className={`font-bold font-orbitron shrink-0 text-xs mt-1 ${turn.role === 'system' ? 'text-cyan-500' : 'text-pink-500'}`}>
                    [{turn.role === 'system' ? 'SYS' : 'CORE'}]:
                  </span>
                  <div className="flex-1 bg-slate-900/40 p-4 rounded-r-md border-l border-cyan-500/20 backdrop-blur-sm animate-decrypt-content">
                    {turn.taskId && (
                      <div className="flex justify-between items-center mb-2 border-b border-cyan-500/10 pb-1">
                         <span className="text-[8px] font-orbitron text-cyan-600 tracking-widest">TASK_ID: {turn.taskId}</span>
                         <span className="text-[8px] font-orbitron text-pink-700 font-bold uppercase">{turn.category || 'GENERAL'}</span>
                      </div>
                    )}
                    <p className="leading-relaxed text-sm md:text-base font-fira text-cyan-50/95">{turn.content}</p>
                  </div>
                  
                  {turn.speechData && (
                    <button 
                      onClick={() => handleToggleSpeech(turn, index)}
                      className={`shrink-0 p-2 rounded-full border transition-all mt-1 ${playingIndex === index ? 'border-cyan-400 bg-cyan-400 text-black' : 'border-slate-800 text-slate-500'}`}
                    >
                      {playingIndex === index ? '■' : '▶'}
                    </button>
                  )}
                </div>

                {turn.mathProblem && (
                  <div className="ml-10 p-4 bg-cyan-950/20 border-l-4 border-cyan-500 text-cyan-50 animate-decrypt-fast">
                     <p className="italic font-medium text-base font-fira">{turn.mathProblem}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
      {isLoading && (
        <div className="flex items-center gap-3 text-cyan-500 animate-pulse ml-2 py-4">
          <span className="font-orbitron text-[9px] tracking-widest">BUFF_NEURAL_STREAM...</span>
        </div>
      )}
      <style>{`
        @keyframes sharpenFast {
          0% { filter: blur(8px); opacity: 0; }
          100% { filter: blur(0); opacity: 1; }
        }
        .animate-sharpen-fast { animation: sharpenFast 0.6s ease-out forwards; }
        @keyframes decryptContent {
          0% { clip-path: inset(0 100% 0 0); opacity: 0; transform: translateX(-20px); }
          50% { opacity: 0.5; }
          100% { clip-path: inset(0 0 0 0); opacity: 1; transform: translateX(0); }
        }
        .animate-decrypt-content { animation: decryptContent 1.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default TerminalOutput;
