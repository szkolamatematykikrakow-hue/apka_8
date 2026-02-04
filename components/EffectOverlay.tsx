
import React from 'react';

interface EffectOverlayProps {
  isSuccess: boolean;
  isError: boolean;
  isLoading: boolean;
  isDamage?: boolean;
}

const EffectOverlay: React.FC<EffectOverlayProps> = ({ isSuccess, isError, isLoading, isDamage }) => {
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
            GRODŹ_OTWARTA
          </div>
          {/* Animacja otwierania grodzi przeciwatomowej na statku kosmicznym */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative w-full h-full">
              {/* Gate visuals removed for a cleaner success effect */}
              {/* Światło przebijające się przez szczelinę - energetyczne */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/30 to-transparent animate-light-reveal opacity-0"></div>
              {/* Holographic effects removed to eliminate sparks */}
              {/* Energy arcs removed */}
            </div>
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

      {/* DAMAGE OVERLAY with sparks */}
      {isDamage && (
        <div className="absolute inset-0 pointer-events-none animate-fluorescent-flicker">
          {/* Dimming effect - losowy poziom przygasania */}
          <div
            className="absolute inset-0 animate-fadeInSlow"
            style={{ backgroundColor: `rgba(0, 0, 0, ${0.3 + Math.random() * 0.3})` }}
          />
          
          {/* Sparks removed to reduce visual clutter */}
          
          {/* Electric arcs removed */}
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




        @keyframes fluorescent-flicker {
          0%, 100% { opacity: 1; filter: brightness(1); }
          2% { opacity: 0.8; filter: brightness(0.7); }
          4% { opacity: 1; filter: brightness(1); }
          6% { opacity: 0.9; filter: brightness(0.8); }
          8% { opacity: 1; filter: brightness(1); }
          10% { opacity: 0.85; filter: brightness(0.75); }
          12% { opacity: 1; filter: brightness(1); }
          50% { opacity: 1; filter: brightness(1); }
          52% { opacity: 0.8; filter: brightness(0.7); }
          54% { opacity: 1; filter: brightness(1); }
          56% { opacity: 0.9; filter: brightness(0.8); }
          58% { opacity: 1; filter: brightness(1); }
        }

        @keyframes gate-open-left {
          0% { transform: translateX(0); }
          50% { transform: translateX(-20%); }
          100% { transform: translateX(-50%); }
        }

        @keyframes gate-open-right {
          0% { transform: translateX(0); }
          50% { transform: translateX(20%); }
          100% { transform: translateX(50%); }
        }

        @keyframes light-reveal {
          0% { opacity: 0; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }

        @keyframes energy-pulse {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }

        @keyframes laser-scan {
          0% { transform: translateY(-100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }

        @keyframes laser-scan-reverse {
          0% { transform: translateY(100%); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(-100%); opacity: 0; }
        }


        .animate-zoomOut { animation: zoomOut 6.0s ease-out forwards; } /* 3x longer */
        .animate-fadeInSlow { animation: fadeInSlow 0.5s ease-out forwards; }


        .animate-fluorescent-flicker { animation: fluorescent-flicker 1.5s ease-in-out forwards; }
        .animate-gate-open-left { animation: gate-open-left 2.0s ease-out forwards; }
        .animate-gate-open-right { animation: gate-open-right 2.0s ease-out forwards; }
        .animate-light-reveal { animation: light-reveal 2.0s ease-out forwards; }
        .animate-energy-pulse { animation: energy-pulse 2.0s ease-in-out infinite; }
        .animate-laser-scan { animation: laser-scan 1.5s ease-in-out infinite; }
        .animate-laser-scan-reverse { animation: laser-scan-reverse 1.5s ease-in-out infinite; }

      `}</style>
    </div>
  );
};

export default EffectOverlay;
