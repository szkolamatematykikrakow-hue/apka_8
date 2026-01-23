
import React, { useState } from 'react';

interface SystemLogsProps {
  logs: string[];
}

const SystemLogs: React.FC<SystemLogsProps> = ({ logs }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`mt-4 p-3 border border-cyan-500/10 bg-black/80 rounded-md transition-all duration-500 overflow-hidden flex flex-col
      ${isExpanded ? 'fixed inset-4 z-[100] h-auto shadow-[0_0_50px_rgba(6,182,212,0.3)]' : 'h-44'}`}>
      
      <div className="flex justify-between items-center mb-2 border-b border-cyan-500/20 pb-1 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse" />
          <span className="text-[8px] font-orbitron text-cyan-500 font-bold uppercase tracking-widest">System_Logs</span>
        </div>
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-[7px] font-orbitron text-cyan-700 hover:text-cyan-400 border border-cyan-900 px-2 py-0.5 transition-colors uppercase"
        >
          {isExpanded ? '[ Collapse ]' : '[ Maximize ]'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col-reverse">
        {logs.map((log, i) => (
          <div 
            key={`${log}-${i}`} 
            className={`font-fira mb-1.5 border-l-2 pl-2 animate-logIn
              ${log.includes('FAILURE') || log.includes('ERROR') ? 'border-red-600 text-red-500' : 'border-cyan-900 text-cyan-500/60'}
              ${isExpanded ? 'text-[10px]' : 'text-[7px]'}`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {log}
          </div>
        ))}
      </div>
      
      {isExpanded && (
        <div className="mt-2 pt-2 border-t border-cyan-900/30 text-right">
          <span className="text-[8px] font-orbitron text-cyan-900">KERNEL_ADDR: 0x00FF821 | LOG_COUNT: {logs.length}</span>
        </div>
      )}

      <style>{`
        @keyframes logIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .animate-logIn { animation: logIn 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default SystemLogs;
