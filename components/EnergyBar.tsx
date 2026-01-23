
import React from 'react';

interface EnergyBarProps {
  hp: number;
  maxHp: number;
}

const EnergyBar: React.FC<EnergyBarProps> = ({ hp, maxHp }) => {
  const isDanger = hp === 1;
  const isWarning = hp === 2;
  
  // Dynamic color selection based on health level
  const getEnergyColor = () => {
    if (hp >= 3) return 'bg-green-500 border-green-300 shadow-[0_0_15px_rgba(34,197,94,0.6)]';
    if (hp === 2) return 'bg-orange-500 border-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.6)]';
    return 'bg-red-600 border-red-400 shadow-[0_0_15px_rgba(220,38,38,0.8)]';
  };

  const getStatusText = () => {
    if (hp >= 3) return 'STATUS: STABILNY';
    if (hp === 2) return 'STATUS: OSTRZEŻENIE';
    return 'STATUS: KRYTYCZNY';
  };

  const getStatusTextColor = () => {
    if (hp >= 3) return 'text-green-500';
    if (hp === 2) return 'text-orange-500';
    return 'text-red-500 animate-flicker';
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 h-6">
        {[...Array(maxHp)].map((_, i) => {
          const isActive = i < hp;
          return (
            <div
              key={i}
              className={`relative h-full w-8 transition-all duration-500 ease-out transform -skew-x-12 border border-opacity-50
                ${isActive 
                  ? getEnergyColor()
                  : 'bg-slate-900 border-slate-700 shadow-none'
                }
                ${isDanger && isActive ? 'animate-pulse' : ''}
              `}
            >
              {/* Internal detail line for a more mechanical look */}
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent pointer-events-none" />
              )}
              
              {/* Glitch overlay for the segments when active */}
              {isActive && (
                <div className="absolute inset-0 bg-white/5 animate-pulse mix-blend-overlay" />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex justify-between items-center px-1">
        <span className={`text-[9px] font-bold tracking-widest font-orbitron ${getStatusTextColor()}`}>
          {getStatusText()}
        </span>
        <span className="text-[10px] font-orbitron text-slate-500">
          {Math.round((hp / maxHp) * 100)}%
        </span>
      </div>
    </div>
  );
};

export default EnergyBar;
