
/**
 * Usługa obsługująca trwałość danych gracza, zapis wyników i raportów diagnostycznych.
 */
export const dataStoreService = {
  /**
   * Zapisuje raport diagnostyczny fizycznie do pliku tekstowego oraz symuluje zapis do bazy danych.
   */
  async saveDiagnosticReport(
    email: string, 
    score: number, 
    diagnostic: string, 
    categoryStats: Record<string, { total: number, correct: number }>,
    screenshotData?: string // base64 image
  ): Promise<boolean> {
    try {
      // Symulacja opóźnienia sieciowego przed zapisem
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const timestamp = new Date().toLocaleString('pl-PL');
      
      // 1. Symulacja zapisu do bazy danych (używamy localStorage jako atrapy bazy danych)
      const dbEntry = {
        email,
        score,
        diagnostic,
        categoryStats,
        timestamp,
        screenshot: screenshotData ? "ATTACHED" : "NONE"
      };
      
      const existingLeads = JSON.parse(localStorage.getItem('DELTA_OPERATIONS_LEADS') || '[]');
      existingLeads.push({ ...dbEntry, screenshot: screenshotData }); // Real data saved for local storage debug
      localStorage.setItem('DELTA_OPERATIONS_LEADS', JSON.stringify(existingLeads));

      console.log(">>> DATABASE_ENTRY_SAVED:", dbEntry);

      // 2. Budowanie wizualizacji statystyk (wykresy ASCII) dla pliku TXT
      let statsSection = "";
      Object.entries(categoryStats).forEach(([cat, stat]) => {
        const pct = Math.round((stat.correct / stat.total) * 100);
        const barWidth = 20;
        const filledWidth = Math.round((pct / 100) * barWidth);
        const bar = '[' + '#'.repeat(filledWidth) + '.'.repeat(barWidth - filledWidth) + ']';
        
        statsSection += `${cat.padEnd(20)} ${bar} ${pct}%\n`;
        statsSection += `   (Poprawne: ${stat.correct} / Wszystkie: ${stat.total})\n\n`;
      });

      // Budowanie treści pliku TXT
      const content = `
*******************************************************************************
*             OPERACJA DELTA: PROTOKÓŁ DIAGNOSTYCZNY v2.5                     *
*******************************************************************************

STATUS SYSTEMU: ZARCHIWIZOWANO W BAZIE DANYCH
DATA WYGENEROWANIA: ${timestamp}
IDENTYFIKATOR OPERATORA: ${email}
KOŃCOWY WYNIK NEURONOWY: ${score} PKT

===============================================================================
I. ANALIZA WARSTWOWA KONCEPTÓW (STATYSTYKI I WYKRESY)
===============================================================================

${statsSection || "Brak danych statystycznych dla tej sesji.\n"}

===============================================================================
II. SZCZEGÓŁOWA DIAGNOZA AI (LOGI KOGNITYWNE)
===============================================================================

${diagnostic || "Brak szczegółowej analizy od Rdzenia Delta."}

===============================================================================
III. REKOMENDACJE EKSPERCKIE
===============================================================================
Na podstawie Twoich wyników zalecamy skupienie się na kategoriach o najniższym
procencie mastery (poniżej 50%). Twój profil kognitywny został przesłany do 
analizy zewnętrznej i zapisany w centralnej bazie danych operacji Delta.

Wkrótce otrzymasz spersonalizowany plan treningowy na podany adres e-mail.

-------------------------------------------------------------------------------
GENERATOR: DELTA_v18.5_PHYSICAL_DUMP
PODPIS CYFROWY: [0x88AF-DELTA-FINAL]
SCREENSHOT_ATTACHED: ${screenshotData ? 'YES' : 'NO'}
*******************************************************************************
`;

      // Tworzenie Bloba i wyzwalanie pobierania pliku
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Raport_Delta_Egzamin_${Date.now()}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Jeśli mamy zrzut ekranu, pobierz go również jako dowód
      if (screenshotData) {
        const imgLink = document.createElement('a');
        imgLink.href = screenshotData;
        imgLink.download = `Zrzut_Diagnostyczny_Delta_${Date.now()}.png`;
        imgLink.click();
      }

      console.log(">>> PHYSICAL DATA ARCHIVING AND DATABASE SYNC COMPLETE.");
      return true;
    } catch (error) {
      console.error(">>> FILE_WRITE_OR_DB_SYNC_ERROR:", error);
      return false;
    }
  }
};
