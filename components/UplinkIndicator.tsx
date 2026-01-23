
import React from 'react';

interface UplinkIndicatorProps {
  status: 'online' | 'fallback' | 'error' | 'connecting';
  hasHadError?: boolean;
}

const UplinkIndicator: React.FC<UplinkIndicatorProps> = ({ status, hasHadError }) => {
  const config = {
    online: { 
      color: 'bg-green-500', 
      label: 'API_STABLE', 
      shadow: 'shadow-[0_0_10px_#22c55e]', 
      pulseClass: 'animate-ping' 
    },
    fallback: { 
      color: 'bg-orange-500', 
      label: 'LOCAL_FALLBACK', 
      shadow: 'shadow-[0_0_10px_#f97316]', 
      pulseClass: 'animate-pulse' 
    },
    error: { 
      color: 'bg-red-600', 
      label: 'LINK_CRITICAL', 
      shadow: 'shadow-[0_0_15px_#dc2626]', 
      pulseClass: 'animate-status-error' 
    },
    connecting: { 
      color: 'bg-cyan-500', 
      label: 'SYNCING...', 
      shadow: 'shadow-[0_0_10px_#06b6d4]', 
      pulseClass: 'animate-ping' 
    }
  };

  const current = config[status];

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 px-3 py-1 border border-cyan-900/30 bg-black/40 rounded-full transition-all duration-500">
        <div className="relative flex h-2 w-2">
          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${current.color} ${current.pulseClass}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${current.color} ${current.shadow}`}></span>
        </div>
        <span className={`text-[8px] font-orbitron font-bold tracking-widest transition-colors duration-300 ${current.color.replace('bg-', 'text-')}`}>
          {current.label}
        </span>
      </div>
      
      {hasHadError && status !== 'error' && (
        <div className="flex items-center gap-1 opacity-60">
          <div className="w-8 h-px border-t border-dashed border-red-500"></div>
          <span className="text-[6px] font-orbitron text-red-500 font-bold uppercase tracking-tighter">RECOVERED</span>
        </div>
      )}
    </div>
  );
};

export default UplinkIndicator;
