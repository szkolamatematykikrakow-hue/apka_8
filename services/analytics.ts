// 1. Definicja typów dla TypeScript (zapobiega błędom kompilacji)
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

/**
 * Główny obiekt analityki dla "Operacji Delta"
 */
export const Analytics = {
  
  // Uniwersalna funkcja wysyłająca zdarzenia
  sendEvent: (action: string, label: string, value: number = 0) => {
    if (typeof window.gtag !== 'undefined') {
      window.gtag('event', action, {
        'event_category': 'gameplay',
        'event_label': label,
        'value': value
      });
    }
  },

  // Zdarzenie: Poprawne rozwiązanie zagadki (np. wynik 0)
  trackSuccess: (taskName: string) => {
    Analytics.sendEvent('task_completed', taskName, 1);
  },

  // Zdarzenie: Błąd w obliczeniach
  trackFailure: (taskName: string) => {
    Analytics.sendEvent('task_error', taskName, 0);
  },

  // Zdarzenie: Interakcja z interfejsem (np. social media)
  trackClick: (targetName: string) => {
    Analytics.sendEvent('ui_interaction', targetName);
  }
};
