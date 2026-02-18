
import React, { useState, useMemo, useRef } from 'react';
import { dataStoreService } from '../services/dataStoreService';
import { Analytics } from '../services/analytics';

// Assume html2canvas is available globally from index.html
declare var html2canvas: any;

interface DiagnosticFormProps {
  score: number;
  diagnosticFeedback?: string;
  categoryStats: Record<string, { total: number, correct: number }>;
  onLog: (msg: string) => void;
}

const DiagnosticForm: React.FC<DiagnosticFormProps> = ({ score, diagnosticFeedback, categoryStats, onLog }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const reportRef = useRef<HTMLDivElement>(null);

  const parsedFeedback = useMemo(() => {
    if (!diagnosticFeedback) return { main: "", strengths: [], weaknesses: [], recommendations: [] };
    
    const sections = {
      main: "",
      strengths: [] as string[],
      weaknesses: [] as string[],
      recommendations: [] as string[]
    };

    // Attempt to parse structured format from Gemini
    const strengthsMatch = diagnosticFeedback.match(/\[MOCNE STRONY\]:?([\s\S]*?)(?=\[SŁABE STRONY\]|\[REKOMENDACJE\]|$)/i);
    const weaknessesMatch = diagnosticFeedback.match(/\[SŁABE STRONY\]:?([\s\S]*?)(?=\[MOCNE STRONY\]|\[REKOMENDACJE\]|$)/i);
    const recommendationsMatch = diagnosticFeedback.match(/\[REKOMENDACJE\]:?([\s\S]*?)(?=\[MOCNE STRONY\]|\[SŁABE STRONY\]|$)/i);

    if (strengthsMatch) sections.strengths = strengthsMatch[1].split(/\n|,|;/).map(s => s.trim()).filter(s => s.length > 5);
    if (weaknessesMatch) sections.weaknesses = weaknessesMatch[1].split(/\n|,|;/).map(s => s.trim()).filter(s => s.length > 5);
    if (recommendationsMatch) sections.recommendations = recommendationsMatch[1].split(/\n|,|;/).map(s => s.trim()).filter(s => s.length > 5);
    
    sections.main = diagnosticFeedback.split('[')[0].trim();

    return sections;
  }, [diagnosticFeedback]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || status !== 'idle') return;
    
    setStatus('sending');
    onLog(`INITIATING_SECURE_TRANSMISSION: ${email}`);
    
    let screenshotBase64: string | undefined = undefined;
    
    // Capture screenshot if ref is available and html2canvas is loaded
    if (reportRef.current && typeof html2canvas !== 'undefined') {
      try {
        onLog("CAPTURING_VISUAL_DIAGNOSTIC...");
        const canvas = await html2canvas(reportRef.current, {
          backgroundColor: '#000000',
          scale: 2,
          logging: false,
          useCORS: true
        });
        screenshotBase64 = canvas.toDataURL('image/png');
      } catch (err) {
        console.warn("Screenshot capture failed, proceeding with data only.");
      }
    }

    // Pass categoryStats and screenshot to the service
    const success = await dataStoreService.saveDiagnosticReport(
      email, 
      score, 
      diagnosticFeedback || "",
      categoryStats,
      screenshotBase64
    );
    
    if (success) {
      setStatus('sent');
      onLog("TRANSMISSION_COMPLETE: PHYSICAL_FILE_AND_SCREENSHOT_GENERATED");
    } else {
      setStatus('idle');
      onLog("TRANSMISSION_FAILURE: RETRY_REQUIRED");
    }
  };

  const getMasteryColor = (pct: number) => {
    if (pct >= 80) return 'text-green-400';
    if (pct >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div ref={reportRef} className="max-w-4xl w-full bg-black/80 border border-cyan-500/30 p-6 md:p-8 rounded-2xl text-left backdrop-blur-3xl shadow-3xl relative overflow-hidden animate-slideUp">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse" />
      
      <div className="flex justify-between items-start mb-6 border-b border-cyan-500/20 pb-4">
        <div>
          <h3 className="text-cyan-400 font-orbitron text-lg font-bold uppercase tracking-[0.3em]">DIAGNOSTIC_ANALYSIS</h3>
          <p className="text-cyan-800 font-orbitron text-[8px] tracking-widest uppercase">Ewaluacja parametrów kognitywnych v2.5</p>
        </div>
        <div className="text-right">
          <span className="text-cyan-700 text-[8px] font-orbitron block uppercase">Sync_Efficiency</span>
          <span className="text-2xl font-orbitron font-bold text-cyan-400">{score}pts</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="space-y-4">
          <section>
            <h4 className="text-cyan-500 font-orbitron text-[9px] font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <div className="w-1 h-1 bg-cyan-500 rounded-full" /> PODSUMOWANIE_OGÓLNE
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed font-fira italic">
              {parsedFeedback.main || "System przeanalizował Twoje interakcje z protokołem Delta. Wykryto wzorce stabilności w niższych warstwach logicznych, jednak rdzeń wymaga dodatkowej kalibracji."}
            </p>
          </section>

          <section className="bg-cyan-900/10 p-3 border-l-2 border-cyan-500/40 rounded-r-lg">
            <h4 className="text-cyan-400 font-orbitron text-[8px] font-bold uppercase mb-3">Statystyki_Kategorii</h4>
            <div className="space-y-2">
              {Object.entries(categoryStats).map(([cat, stat]) => {
                const pct = Math.round((stat.correct / stat.total) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-[7px] font-orbitron">
                      <span className="text-slate-400">{cat}</span>
                      <span className={getMasteryColor(pct)}>{pct}% Mastery</span>
                    </div>
                    <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-1000 ${pct >= 80 ? 'bg-green-500' : pct >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              {Object.keys(categoryStats).length === 0 && (
                <p className="text-[8px] text-slate-600 uppercase italic">Brak wystarczających danych do analizy warstwowej.</p>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <div className="p-3 bg-green-950/20 border border-green-500/20 rounded-lg">
              <h4 className="text-green-400 font-orbitron text-[8px] font-bold uppercase mb-1 flex items-center gap-2">
                <span className="text-xs">✓</span> MOCNE_STRONY
              </h4>
              <ul className="space-y-0.5">
                {parsedFeedback.strengths.length > 0 ? parsedFeedback.strengths.map((s, i) => (
                  <li key={i} className="text-slate-300 text-[9px] font-fira leading-tight">• {s}</li>
                )) : <li className="text-slate-600 text-[9px] font-fira italic">Brak danych...</li>}
              </ul>
            </div>

            <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-lg">
              <h4 className="text-red-400 font-orbitron text-[8px] font-bold uppercase mb-1 flex items-center gap-2">
                <span className="text-xs">!</span> OBSZARY_KRYTYCZNE
              </h4>
              <ul className="space-y-0.5">
                {parsedFeedback.weaknesses.length > 0 ? parsedFeedback.weaknesses.map((s, i) => (
                  <li key={i} className="text-slate-300 text-[9px] font-fira leading-tight">• {s}</li>
                )) : <li className="text-slate-600 text-[9px] font-fira italic">Brak danych...</li>}
              </ul>
            </div>

            <div className="p-3 bg-yellow-900/10 border border-yellow-500/20 rounded-lg">
              <h4 className="text-yellow-500 font-orbitron text-[8px] font-bold uppercase mb-1 flex items-center gap-2">
                <span className="text-xs">⚙</span> REKOMENDACJE_SYSTEMOWE
              </h4>
              <ul className="space-y-0.5">
                {parsedFeedback.recommendations.length > 0 ? parsedFeedback.recommendations.map((s, i) => (
                  <li key={i} className="text-slate-300 text-[9px] font-fira leading-tight">• {s}</li>
                )) : <li className="text-slate-600 text-[9px] font-fira italic">Brak danych...</li>}
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      <div className="bg-cyan-900/10 p-4 border-l-4 border-yellow-500 mb-6 text-left rounded-r-md">
        <div className="flex items-center gap-3 mb-1">
          <svg className="w-4 h-4 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <p className="text-yellow-500 font-bold text-[10px] uppercase tracking-widest font-orbitron">Darmowa Konsultacja_Ekspercka</p>
        </div>
        <p className="text-white text-[10px] leading-relaxed font-fira">
          Chcesz osiągnąć <strong>100% na egzaminie ósmoklasisty</strong>? Skorzystaj z darmowej diagnozy od nauczyciela z 20-letnim stażem. Otrzymasz spersonalizowany plan treningowy Twojego logicznego rdzenia.
        </p>
      </div>
      
      {status !== 'sent' ? (
        <form onSubmit={handleEmailSubmit} className="flex flex-col md:flex-row gap-3 max-w-2xl mx-auto">
          <input 
            type="email" required placeholder="TWOJ_ADRES@TERMINAL.PL" value={email} onChange={(e) => setEmail(e.target.value)}
            disabled={status === 'sending'}
            className="flex-1 bg-black/60 border border-cyan-500/40 px-4 py-2 text-cyan-200 text-xs outline-none focus:border-cyan-400 transition-colors disabled:opacity-50 font-fira"
          />
          <button 
            type="submit" 
            disabled={status === 'sending'}
            className="bg-cyan-600 hover:bg-cyan-400 text-black font-bold px-8 py-2 font-orbitron text-[10px] tracking-widest transition-all hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50"
          >
            {status === 'sending' ? 'TRANSMITTING...' : 'ZAPISZ I POBIERZ RAPORT'}
          </button>
        </form>
      ) : (
        <div className="py-4 flex flex-col items-center gap-2 animate-pulse">
          <div className="text-green-400 font-bold font-orbitron text-[10px] tracking-widest border border-green-500/40 px-8 py-3 bg-green-950/20">
            RAPORT_POBRANY: ARCHIWIZACJA_W_BAZIE_ZAKOŃCZONA
          </div>
          <p className="text-[9px] text-green-700 uppercase font-orbitron tracking-widest">Ekspert skontaktuje się z Tobą wkrótce.</p>
        </div>
      )}

      <div className="mt-6 text-center text-xs text-slate-500">
        <p>Śledź nas na social media:</p>
        <div className="flex justify-center gap-4 mt-2">
          <a href="https://www.tiktok.com/@your_profile" target="_blank" rel="noopener noreferrer" onClick={() => Analytics.trackClick('tiktok_link')} className="hover:text-cyan-400 transition-colors">TikTok</a>
          <a href="https://github.com/your_username/your_repo" target="_blank" rel="noopener noreferrer" onClick={() => Analytics.trackClick('github_link')} className="hover:text-cyan-400 transition-colors">GitHub</a>
        </div>
      </div>
    </div>
  );
};

export default DiagnosticForm;
