
import React, { useMemo, useState, useRef } from 'react';

interface MindMapNode {
  id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  parent?: string;
}

interface MiniMapProps {
  currentStage: number;
  isGameOver: boolean;
  hp: number;
  isLoading?: boolean;
  isSuccess?: boolean;
  isError?: boolean;
  categoryStats: Record<string, { total: number, correct: number }>;
  categoryHistory: string[];
}

const MIND_MAP_STRUCTURE: MindMapNode[] = [
  { id: 'RDZEŃ', name: 'RDZEŃ_DELTA', description: 'Główny hub decyzyjny zbierający dane o progresji systemu i stanie Twojego neuronowego łącza.', x: 50, y: 50 },
  { id: 'ARYTMETYKA', name: 'ARYTMETYKA', description: 'Podstawowe operacje logiczne: dodawanie, odejmowanie i średnia arytmetyczna. Fundament stabilności całego systemu operacyjnego.', x: 20, y: 30, parent: 'RDZEŃ' },
  { id: 'UŁAMKI', name: 'UŁAMKI', description: 'Podział zasobów na części. Ułamki zwykłe i dziesiętne pozwalają na precyzyjną alokację pamięci w uszkodzonych sektorach.', x: 15, y: 15, parent: 'ARYTMETYKA' },
  { id: 'PROCENTY', name: 'PROCENTY', description: 'Zarządzanie wydajnością energetyczną. Obliczanie procentów to klucz do przetrwania w systemie Delta pod obciążeniem.', x: 35, y: 15, parent: 'ARYTMETYKA' },
  { id: 'POTĘGI', name: 'POTĘGI', description: 'Wykładniczy wzrost siły sygnału. Operacje na potęgach pozwalają na kompresję ogromnych zbiorów danych do formatu transmisyjnego.', x: 15, y: 55, parent: 'RDZEŃ' },
  { id: 'PIERWIASTKI', name: 'PIERWIASTKI', description: 'Operacje odwrotne do potęgowania. Wyciąganie pierwiastków to klucz do deszyfracji sprzętowej i łamania kluczy RSA.', x: 15, y: 80, parent: 'POTĘGI' },
  { id: 'GEOMETRIA', name: 'GEOMETRIA', description: 'Analiza struktur przestrzennych: pola i obwody pól siłowych oraz orientacja w korytarzach AI za pomocą twierdzenia Pitagorasa.', x: 80, y: 30, parent: 'RDZEŃ' },
  { id: 'RÓWNANIA', name: 'RÓWNANIA', description: 'Logika zmiennych. Rozwiązywanie niewiadomych pozwala na przejęcie kontroli nad windami, mostami i protokołami transportowymi.', x: 85, y: 65, parent: 'RDZEŃ' },
  { id: 'PRAWDOPODOBIEŃSTWO', name: 'PRAWDOPODOB.', description: 'Rachunek ryzyka. Przewidywanie ruchów AI oparte na zdarzeniach losowych i statystyce. Wyznaczanie średniej błędów krytycznych.', x: 50, y: 85, parent: 'RDZEŃ' },
];

const MiniMap: React.FC<MiniMapProps> = ({ hp, isSuccess, isError, categoryStats, categoryHistory }) => {
  const [hoveredNode, setHoveredNode] = useState<MindMapNode | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const nodeStatus = useMemo(() => {
    const lastCategory = categoryHistory[categoryHistory.length - 1]?.toUpperCase();
    return MIND_MAP_STRUCTURE.map(node => {
      const stats = categoryStats[node.id];
      const total = stats?.total || 0;
      const correct = stats?.correct || 0;
      const percentage = total > 0 ? (correct / total) * 100 : 0;
      
      return {
        ...node,
        isMastered: total > 0,
        isCurrent: node.id === lastCategory,
        percentage,
        count: total
      };
    });
  }, [categoryStats, categoryHistory]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 25; 
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -25;
    setTilt({ x, y });
  };

  const getColorByPercentage = (percentage: number, isVisited: boolean) => {
    if (!isVisited) return "#1e293b";
    
    // 5-Level scale
    if (percentage >= 80) return "#22c55e"; // Green
    if (percentage >= 60) return "#10b981"; // Teal/Light Green
    if (percentage >= 40) return "#eab308"; // Yellow
    if (percentage >= 20) return "#f97316"; // Orange
    return "#ef4444"; // Red
  };

  const getLinkColor = (nodeId: string, isCurrent: boolean) => {
    if (isSuccess && isCurrent) return "#22c55e";
    const node = nodeStatus.find(n => n.id === nodeId);
    if (!node) return "#1e293b";
    return getColorByPercentage(node.percentage, node.isMastered);
  };

  return (
    <div className="flex flex-col h-full select-none relative p-2 font-orbitron overflow-hidden">
      <div className="mb-2 flex items-center justify-between z-10 px-1">
        <div className="flex flex-col">
          <span className="text-[7px] text-cyan-500 font-bold tracking-[0.2em] uppercase">NEURAL_SYNC_MAP_3D</span>
          <span className="text-[5px] text-cyan-900/60 uppercase">System_Active: Cycle_{Math.floor(categoryHistory.length / MIND_MAP_STRUCTURE.length) + 1}</span>
        </div>
        <div className={`w-1.5 h-1.5 rounded-full ${isSuccess ? 'bg-green-500 animate-ping' : hp === 1 ? 'bg-red-600 animate-pulse' : 'bg-cyan-900'}`} />
      </div>
      
      <div 
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => { setTilt({ x: 0, y: 0 }); setHoveredNode(null); }}
        className="flex-1 relative bg-black/60 border border-cyan-900/30 rounded-lg overflow-hidden shadow-2xl transform-gpu transition-transform duration-200 ease-out"
        style={{ 
          transform: `perspective(1000px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          transformStyle: 'preserve-3d'
        }}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: 'translateZ(-10px)' }}>
          <defs>
            <filter id="nodeGlow">
              <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {nodeStatus.map(node => {
            if (!node.parent) return null;
            const parent = nodeStatus.find(p => p.id === node.parent);
            if (!parent) return null;
            
            const isLineActive = node.isMastered || node.isCurrent;
            const lineColor = getLinkColor(node.id, node.isCurrent);
            
            const thickness = isLineActive ? (hp === 3 ? 2 : hp === 2 ? 1 : 0.5) : 0.5;
            const opacity = isLineActive ? 0.6 : 0.1;

            return (
              <g key={`${node.id}-link`} filter="url(#nodeGlow)">
                <line 
                  x1={`${parent.x}%`} y1={`${parent.y}%`}
                  x2={`${node.x}%`} y2={`${node.y}%`}
                  stroke={lineColor}
                  strokeWidth={thickness}
                  opacity={opacity}
                  className={isLineActive ? "animate-flow" : ""}
                  style={{ transition: 'stroke 1s ease, stroke-width 1s ease' }}
                />
              </g>
            );
          })}
        </svg>

        {nodeStatus.map(node => {
          const nodeColor = node.isCurrent ? "#ffffff" : getColorByPercentage(node.percentage, node.isMastered);
          const isHovered = hoveredNode?.id === node.id;
          const shouldGlitch = isHovered || isError;
          
          return (
            <div 
              key={node.id}
              onMouseEnter={() => setHoveredNode(node)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group cursor-help z-10 transition-all duration-300
                ${shouldGlitch ? 'animate-node-glitch' : ''}`}
              style={{ 
                left: `${node.x}%`, 
                top: `${node.y}%`,
                transform: `translate(-50%, -50%) translateZ(${node.isCurrent || isHovered ? '60px' : '0px'}) rotateY(${isHovered ? tilt.x * 0.5 : 0}deg) rotateX(${isHovered ? tilt.y * 0.5 : 0}deg)`,
                transformStyle: 'preserve-3d'
              }}
            >
              <div className={`relative transition-all duration-500 ${node.isCurrent ? 'scale-150' : 'scale-100'}`}>
                <div 
                  className={`w-3.5 h-3.5 rotate-45 border shadow-lg transition-all duration-300 ${shouldGlitch ? 'animate-node-flicker' : ''}`}
                  style={{ 
                    backgroundColor: nodeColor, 
                    borderColor: node.isMastered ? 'white' : 'rgba(255,255,255,0.1)',
                    boxShadow: node.isMastered ? `0 0 15px ${nodeColor}` : 'none'
                  }}
                />
                {node.isCurrent && (
                  <div className="absolute inset-0 border border-white animate-ping rounded-sm" />
                )}
              </div>
              
              <div className={`mt-4 px-1 py-0.5 rounded-sm whitespace-nowrap text-[5px] font-bold uppercase tracking-tighter transition-colors
                ${node.isCurrent ? 'bg-white text-black shadow-[0_0_10px_white]' : node.isMastered ? 'text-white' : 'text-slate-700'}`}>
                {node.name}
              </div>
            </div>
          );
        })}

        {hoveredNode && (
          <div className="absolute bottom-4 left-4 right-4 h-28 bg-black/95 border-l-4 border-l-cyan-500 border border-cyan-500/30 p-4 z-50 animate-slideUp shadow-2xl backdrop-blur-lg flex flex-col" style={{ transform: 'translateZ(100px)' }}>
            <div className="flex justify-between items-center mb-1.5 shrink-0">
               <p className="text-cyan-400 text-[9px] font-bold tracking-[0.1em]">{hoveredNode.name}</p>
               <div className="flex items-center gap-1">
                 <div className="w-1 h-1 bg-cyan-500 rounded-full animate-pulse" />
                 <span className="text-[6px] text-cyan-800 font-bold uppercase">MASTERY: {Math.round(nodeStatus.find(n => n.id === hoveredNode.id)?.percentage || 0)}%</span>
               </div>
            </div>
            
            <div className="flex-1 star-wars-container relative">
              <div className="star-wars-crawl text-slate-300 text-[10px] leading-relaxed font-fira text-center uppercase tracking-wider">
                {hoveredNode.description}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-black to-transparent pointer-events-none" />
            </div>

            <div className="mt-1 text-[5px] text-cyan-900/60 uppercase tracking-widest border-t border-cyan-900/20 pt-1 shrink-0 text-right">
              Attempts: {nodeStatus.find(n => n.id === hoveredNode.id)?.count || 0}
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-2 text-[6px] text-cyan-900 uppercase flex justify-between px-1 font-orbitron font-bold">
        <span>SECTORS_ACCESSED: {categoryHistory.length}</span>
        <span>NEURAL_FLOW: {hp * 33}%</span>
      </div>
    </div>
  );
};

export default MiniMap;
