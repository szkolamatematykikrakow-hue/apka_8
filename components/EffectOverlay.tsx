
import React from 'react';

interface EffectOverlayProps {
  isSuccess: boolean;
  isError: boolean;
  isLoading: boolean;
}

const EffectOverlay: React.FC<EffectOverlayProps> = ({ isSuccess, isError, isLoading }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-[80] overflow-hidden">
      {/* LOADING OVERLAY */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[3px] flex items-center justify-center animate-fadeInSlow">
          <div className="relative flex flex-col items-center">
            <div className="relative w-32 h-32 mb-8">
              <div className="absolute inset-0 border-2 border-cyan-500/20 rounded-full animate-ping" />
              <div className="absolute inset-4 border border-cyan-400/40 rounded-full animate-spin [animation-duration:3s]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-cyan-500/10 border border-cyan-500 rounded-sm rotate-45 animate-pulse shadow-[0_0_20px_#06b6d4]" />
              </div>
            </div>

            <div className="w-80 flex flex-col items-center gap-3">
              <div className="w-full h-0.5 bg-slate-900 rounded-full overflow-hidden border border-cyan-500/10">
                <div className="h-full bg-cyan-400 animate-loadingLine shadow-[0_0_15px_#22d3ee]" />
              </div>
              <div className="flex justify-between w-full px-1">
                <span className="text-[7px] font-orbitron text-cyan-700 tracking-widest animate-pulse">UPLINK_SYNC: 98%</span>
                <span className="text-[7px] font-orbitron text-cyan-700 tracking-widest animate-pulse">MEM_ALLOC: OK</span>
              </div>
              <p className="text-[10px] font-orbitron text-cyan-400 font-bold tracking-[0.6em] uppercase mt-2 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                Decrypting_Data
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUCCESS OVERLAY (3 Pulses defined in animations.css) */}
      {isSuccess && (
        <div className="absolute inset-0 animate-pulse3Success backdrop-blur-[1px]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-400 font-orbitron text-7xl font-bold tracking-[1.5em] opacity-10 animate-zoomOut">
            AUTHORIZED
          </div>
        </div>
      )}

      {/* ERROR OVERLAY (3 Pulses defined in animations.css) */}
      {isError && (
        <div className="absolute inset-0 animate-pulse3Error backdrop-blur-[2px]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-red-500 font-orbitron text-6xl font-bold tracking-[0.3em] opacity-30 animate-heavyShake">
            CRITICAL_FAIL
          </div>
        </div>
      )}

      <style>{`
        @keyframes loadingLine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes fadeInSlow { from { opacity: 0; } to { opacity: 1; } }
        @keyframes zoomOut { from { transform: translate(-50%, -50%) scale(1); opacity: 0.3; } to { transform: translate(-50%, -50%) scale(1.5); opacity: 0; } }
        @keyframes heavyShake {
          0%, 100% { transform: translate(-50%, -50%); }
          10%, 30%, 50%, 70%, 90% { transform: translate(-52%, -48%) rotate(1deg); }
          20%, 40%, 60%, 80% { transform: translate(-48%, -52%) rotate(-1deg); }
        }

        .animate-loadingLine { animation: loadingLine 1.5s ease-in-out infinite; }
        .animate-heavyShake { animation: heavyShake 0.4s ease-in-out infinite; }
        .animate-zoomOut { animation: zoomOut 2.0s ease-out forwards; }
        .animate-fadeInSlow { animation: fadeInSlow 0.5s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default EffectOverlay;
