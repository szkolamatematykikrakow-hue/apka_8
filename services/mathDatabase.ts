
import { GeminiResponse } from "../types";

export interface LocalTask extends GeminiResponse {
  id: string;
  category: string;
}

export const MATH_DATABASE: Record<number, LocalTask[]> = {
  1: [
    {
      id: "m1_1",
      category: "ARYTMETYKA",
      narrativeText: "Twoje kroki echo w pustym sektorze A1, gdzie terminale mrugają w rytm Twojego pulsu. Grodź blokująca dostęp do serwerowni wymaga natychmiastowej autoryzacji ułamkowej, inaczej systemy obronne uznają Cię za intruza. Powietrze jest gęste od ozonu, a zepsute kable sypią iskrami na mokrą posadzkę. Musisz działać teraz.",
      mathProblem: "Aby odblokować główną grodź i uniknąć aktywacji wieżyczek, musisz zsumować wartości dwóch fragmentów kodu: 3/4 oraz 1/2. Wynik końcowy podaj w formacie dziesiętnym, który zostanie użyty jako klucz dostępu do systemów Delta. Błąd o nawet 0.01 zablokuje wejście na stałe.",
      correctAnswer: "1.25",
      hintText: "Sprowadź ułamki do wspólnego mianownika (czyli 4) przed dodawaniem. 1/2 to 2/4. Suma to 5/4, co po zamianie na ułamek dziesiętny daje 1.25.",
      diagnosticFeedback: "Analiza wskazuje na biegłość w podstawowych operacjach na ułamkach i ich konwersji, co jest fundamentem stabilności systemowej."
    },
    {
      id: "m1_2",
      category: "PROCENTY",
      narrativeText: "Generator zapasowy buczy niepokojąco, a światła neonów w korytarzu przygasają do niebezpiecznego poziomu 5%. Musisz ręcznie rozdzielić pozostałą energię między sekcję chłodzenia a rdzeń procesora, zachowując precyzyjne proporcje procentowe. Każdy błąd może doprowadzić do niekontrolowanego przegrzania sektora i wybuchu plazmowego.",
      mathProblem: "Główny generator awaryjny dysponuje obecnie mocą 400 jednostek energii. Sekcja chłodzenia wymaga zarezerwowania dokładnie 25% tej mocy dla podtrzymania życia systemów podtrzymywania życia. Oblicz, ile dokładnie jednostek energii zostanie przeznaczonych na ten cel, aby system nie przeszedł w tryb autodestrukcji.",
      correctAnswer: "100",
      hintText: "Obliczanie 25% to to samo co dzielenie przez 4. Możesz też obliczyć 10% (40 jednostek), drugie 10% (kolejne 40) i 5% (połowa z 10%, czyli 20). Razem daje to 100.",
      diagnosticFeedback: "Zrozumienie procentów pozwala na efektywne zarządzanie krytycznymi zasobami w warunkach wysokiego ryzyka."
    },
    {
      id: "m1_3",
      category: "ARYTMETYKA",
      narrativeText: "Zaburzenia w sieci energetycznej Delta OS powodują skoki napięcia, które zagrażają integralności bazy danych. Słyszysz pisk przeciążonych kondensatorów. Musisz szybko obliczyć wypadkową sumę kontrolną impulsów, aby zrównoważyć system przed kolejną falą przeciążenia, która nadchodzi z poziomu podsieci.",
      mathProblem: "System wykrył ujemny impuls prądu wstecznego o wartości -15 oraz silny impuls dodatni o wartości 23. Jaka jest wypadkowa suma tych dwóch wartości, która pozwoli na stabilizację łącza w sektorze logistyki i zapobiegnie usmażeniu Twojego neuronowego łącza?",
      correctAnswer: "8",
      hintText: "Dodajesz liczbę dodatnią do ujemnej. Wyobraź sobie to jako ruch na osi liczbowej: startujesz od -15 i przesuwasz się o 23 jednostki w prawo. Wynik to 8.",
      diagnosticFeedback: "Prawidłowe operowanie liczbami ujemnymi w sytuacjach stresowych świadczy o wysokiej odporności logicznej."
    },
    {
      id: "m1_4",
      category: "PROCENTY",
      narrativeText: "Hakerzy z konkurencyjnej korporacji próbują przejąć Twój protokół przesyłu danych. Ich wirusy wgryzają się w Twój firewall bit po bicie. Musisz zwiększyć siłę szyfrowania o określony procent, aby ich algorytmy brute-force nie zdążyły złamać zabezpieczeń przed końcem Twojej sesji diagnostycznej.",
      mathProblem: "Twoje obecne szyfrowanie ma siłę 80 punktów bezpieczeństwa. System sugeruje zwiększenie tej wartości o dokładnie 20%, aby odeprzeć trwający atak typu zero-day. Jaka będzie nowa, całkowita wartość siły szyfrowania po tej aktualizacji?",
      correctAnswer: "96",
      hintText: "Najpierw oblicz 20% z liczby 80 (czyli 1/5 z 80 = 16), a następnie dodaj otrzymany wynik (16) do pierwotnej wartości 80. Nowy wynik to 96.",
      diagnosticFeedback: "Umiejętność dynamicznego skalowania wartości o procent jest kluczowa dla obronności cybernetycznej."
    },
    {
      id: "m1_5",
      category: "ARYTMETYKA",
      narrativeText: "Automatyczny system czyszczenia dysków został zainfekowany. Zamiast usuwać śmieci, zaczął nadpisywać sektory z wynikami egzaminów losowymi ciągami zer. Musisz przerwać pętlę usuwania, wprowadzając sumę kontrolną opartą na średniej arytmetycznej ostatnich trzech operacji wejścia.",
      mathProblem: "Trzy ostatnie bloki danych miały rozmiary: 12GB, 15GB oraz 18GB. Oblicz średnią arytmetyczną tych wartości, aby stworzyć filtr bezpieczeństwa, który zatrzyma proces nadpisywania danych przed utratą bazy danych sektora południowego.",
      correctAnswer: "15",
      hintText: "Aby obliczyć średnią, zsumuj wszystkie trzy liczby (12+15+18 = 45), a następnie podziel sumę przez ich ilość, czyli 3. Wynik to 15.",
      diagnosticFeedback: "Wyznaczanie średniej to podstawowe narzędzie w statystyce i analizie wydajności systemów."
    },
    {
      id: "m1_6",
      category: "ARYTMETYKA",
      narrativeText: "Magazyn amunicji cyfrowej jest zablokowany. Aby go otworzyć, musisz podać różnicę między stanem zapasów w sektorze alfa i beta. Sensory wskazują, że beta jest na minusie z powodu wycieku danych. Jeśli podasz zły wynik, amunicja ulegnie samozniszczeniu.",
      mathProblem: "W sektorze Alfa jest 45 pakietów danych, natomiast w sektorze Beta odnotowano deficyt wynoszący -12 pakietów. Oblicz różnicę (odejmowanie) między stanem Alfy a stanem Bety, aby zsynchronizować zasoby. Pamiętaj o zasadzie odejmowania liczb ujemnych.",
      correctAnswer: "57",
      hintText: "Działanie to 45 - (-12). Dwa minusy dają plus, więc faktycznie musisz dodać 12 do 45. Wynik to 57.",
      diagnosticFeedback: "Operowanie różnicami w stanach ujemnych to częsty problem przy bilansowaniu systemów energetycznych."
    }
  ],
  2: [
    {
      id: "m2_1",
      category: "POTĘGI",
      narrativeText: "Wchodzisz do serwerowni głębokiego składowania, gdzie rzędy czarnych obudów szumią jednostajnym dźwiękiem. System wykrył błąd w logicznym potęgowaniu ścieżek dostępu, co uniemożliwia odczyt zaszyfrowanych plików z wynikami matur z 2024 roku. Musisz ręcznie naprawić kod potęgowy, aby przywrócić dostęp.",
      mathProblem: "Podczas kompilacji protokołu wykryto krytyczną operację kaskadową: (3^2)^2. Oblicz ostateczną wartość tej potęgi, aby odblokować główny procesor i umożliwić deszyfrację danych z sektora Delta-9. Błąd w obliczeniach spowoduje nieodwracalną utratę kluczy.",
      correctAnswer: "81",
      hintText: "Zastosuj prawo potęgowania potęgi: wykładniki należy przez siebie pomnożyć (2 * 2 = 4). Następnie oblicz wartość 3 do potęgi 4 (czyli 3*3*3*3). Wynik to 81.",
      diagnosticFeedback: "Znajomość praw działań na potęgach jest niezbędna przy optymalizacji złożonych algorytmów obliczeniowych."
    },
    {
      id: "m2_2",
      category: "PIERWIASTKI",
      narrativeText: "Dostęp do bazy danych osobowych jest chroniony przez cyfrowy sejf, którego kluczem jest pierwiastek z unikalnego kodu hardware'u. Terminal prosi o wprowadzenie wartości, a czerwone światła skanera przesuwają się po Twojej twarzy, czekając na poprawną odpowiedź. Każda sekunda zwłoki zwiększa ryzyko wykrycia Twojej lokalizacji.",
      mathProblem: "Szyfr dostępu do sejfu danych został wygenerowany jako pierwiastek kwadratowy z liczby 169. Podaj tę precyzyjną wartość, aby uzyskać autoryzację i przejść do kolejnego etapu infiltracji systemów centralnych.",
      correctAnswer: "13",
      hintText: "Szukasz liczby całkowitej, która pomnożona przez samą siebie daje wynik 169. Skoro 10*10=100, a 20*20=400, szukaj w tym zakresie. Sprawdź 13.",
      diagnosticFeedback: "Biegłość w wyciąganiu pierwiastków kwadratowych pozwala na błyskawiczną deszyfrację zabezpieczeń sprzętowych."
    },
    {
      id: "m2_3",
      category: "POTĘGI",
      narrativeText: "Przesył danych przez światłowód został zakłócony przez pole elektromagnetyczne emitowane przez zbuntowane boty naprawcze. Musisz skorygować częstotliwość sygnału, która jest wyrażona jako iloczyn potęg o tych samych podstawach. Jeśli wynik nie będzie idealny, transmisja zostanie przerwana na zawsze, a Ty zostaniesz odcięty od bazy.",
      mathProblem: "Zbalansuj częstotliwość obliczając wynik działania: 2^3 * 2^4. Podaj ostateczną wartość liczbową tego wyrażenia, aby ustabilizować przesył danych przez uszkodzony sektor i przywrócić łączność z centralą.",
      correctAnswer: "128",
      hintText: "Przy mnożeniu potęg o tych samych podstawach, wykładniki należy do siebie dodać (3 + 4 = 7). Następnie oblicz wartość 2 do potęgi 7. Wynik to 128.",
      diagnosticFeedback: "Zrozumienie relacji między wykładnikami przy mnożeniu potęg to podstawa stabilizacji sygnałów cyfrowych."
    },
    {
      id: "m2_4",
      category: "PIERWIASTKI",
      narrativeText: "Wirtualny system podtrzymywania ciśnienia w rurach chłodzących procesory wymaga kalibracji opartej na pierwiastku sześciennym. Jeśli ciśnienie będzie zbyt wysokie, rdzeń eksploduje. Jeśli zbyt niskie – system się wyłączy. Masz tylko jedną szansę na ustawienie zaworów.",
      mathProblem: "Aby wyrównać ciśnienie, oblicz pierwiastek trzeciego stopnia (sześcienny) z liczby 64. Wynik ten odpowiada za otwarcie głównego zaworu bezpieczeństwa w bloku B.",
      correctAnswer: "4",
      hintText: "Szukasz liczby, która podniesiona do trzeciej potęgi (x * x * x) daje 64. Sprawdź małe liczby, np. 3 (3*3*3=27) lub 4 (4*4*4=64).",
      diagnosticFeedback: "Znajomość pierwiastków wyższych stopni jest kluczowa w mechanice precyzyjnej i inżynierii systemowej."
    },
    {
      id: "m2_5",
      category: "POTĘGI",
      narrativeText: "Szyfrowanie bazy danych korzysta z notacji wykładniczej. Musisz przeliczyć rozmiar pakietu z postaci naukowej na standardową, aby Twój dekoder mógł poprawnie zaalokować pamięć RAM. Brak wolnej pamięci spowoduje krytyczny błąd niebieskiego ekranu.",
      mathProblem: "Pakiet danych ma rozmiar 4.5 * 10^3 bajtów. Podaj tę wartość w postaci zwykłej liczby całkowitej, aby system mógł poprawnie zarezerwować przestrzeń w pamięci operacyjnej.",
      correctAnswer: "4500",
      hintText: "Mnożenie przez 10 do potęgi 3 oznacza przesunięcie przecinka o 3 miejsca w prawo. 4.5 -> 45 -> 450 -> 4500.",
      diagnosticFeedback: "Notacja wykładnicza to standard w nauce i technologii, pozwalający na operowanie bardzo dużymi wartościami."
    }
  ],
  3: [
    {
      id: "m3_1",
      category: "RÓWNANIA",
      narrativeText: "Docierasz do ruchomego mostu łączącego dwa wieżowce korporacji. Most jest sterowany przez system hydrauliczny, który uległ awarii i zablokował się w połowie drogi nad przepaścią pełną neonowego smogu. Jedynym sposobem na jego odblokowanie jest rozwiązanie równania sterującego pozycją siłowników głównego przęsła.",
      mathProblem: "Mechanizm przesuwu mostu jest zablokowany przez równanie liniowe: 4x - 12 = 8. Wyznacz dokładną wartość niewiadomej x, aby ustawić most w pozycji umożliwiającej bezpieczne przejście nad przepaścią i uniknąć upadku w otchłań miasta.",
      correctAnswer: "5",
      hintText: "Przenieś liczbę -12 na prawą stronę równania (zmieniając znak na +12, co daje 8+12=20). Następnie podziel obie strony przez 4. Wynik to 5.",
      diagnosticFeedback: "Rozwiązywanie równań liniowych to fundament logiki algorytmicznej i automatyki systemowej."
    },
    {
      id: "m3_2",
      category: "GEOMETRIA",
      narrativeText: "Antena satelitarna na dachu musi zostać skorygowana, aby nawiązać połączenie z orbitującym hubem Delta-X. Obecne ustawienie jest błędne o kilka stopni, a sygnał ucieka w przestrzeń kosmiczną, gdzie jest zagłuszany przez korporacyjne satelity bojowe. Musisz obliczyć kąt dopełniający, aby skierować wiązkę prosto w odbiornik.",
      mathProblem: "Główna antena satelitarna jest obecnie ustawiona pod kątem 32 stopni względem pionu. Aby uzyskać idealne połączenie, musi zostać odchylona do pełnego kąta prostego (90 stopni). Ile stopni musi wynosić ta korekta, aby nawiązać stabilne łącze?",
      correctAnswer: "58",
      hintText: "Pamiętaj, że kąt prosty to 90 stopni. Odejmij obecną wartość (32) od 90, aby znaleźć brakującą różnicę. Wynik to 58.",
      diagnosticFeedback: "Podstawowa wiedza z zakresu planimetrii i relacji między kątami jest kluczowa dla komunikacji dalekosiężnej."
    },
    {
      id: "m3_3",
      category: "RÓWNANIA",
      narrativeText: "Winda w szybcie centralnym porusza się chaotycznie z powodu wirusa w kodzie pozycjonowania. Słyszysz zgrzyt metalu o metal. Musisz ustalić stałą wartość zmiennej, która odpowiada za piętro docelowe, zanim winda uderzy w dach budynku lub spadnie do piwnic. Czasu masz tyle, ile zajmuje jeden cykl zegara systemowego.",
      mathProblem: "System pozycjonowania windy zgłasza błąd w równaniu sterującym: 5(x + 2) = 25. Rozwiąż to równanie i podaj wartość x, aby przywrócić kontrolę nad ruchem kabiny w szybie centralnym i bezpiecznie wylądować na poziomie 0.",
      correctAnswer: "3",
      hintText: "Podziel obie strony przez 5 (otrzymasz x+2=5), a następnie odejmij 2 od obu stron. Wynik to 3.",
      diagnosticFeedback: "Biegłość w rozwiązywaniu równań z nawiasami pozwala na szybką korektę błędów w oprogramowaniu sterującym."
    },
    {
      id: "m3_4",
      category: "GEOMETRIA",
      narrativeText: "Laserowy skaner bezpieczeństwa przecina korytarz. Aby go ominąć, musisz wyznaczyć trzeci kąt w trójkącie, który tworzą promienie lasera. Jeśli Twoja noga przetnie promień poza wyznaczoną strefą, alarm zostanie uruchomiony, a sekcja zostanie zalana gazem paraliżującym.",
      mathProblem: "W trójkącie uformowanym przez wiązki laserów dwa znane kąty wynoszą 45 stopni oraz 60 stopni. Oblicz miarę trzeciego kąta, aby wyznaczyć bezpieczną ścieżkę przejścia pod skanerem.",
      correctAnswer: "75",
      hintText: "Suma kątów w każdym trójkącie wynosi zawsze 180 stopni. Dodaj znane kąty (45+60=105) i odejmij tę sumę od 180. Wynik to 75.",
      diagnosticFeedback: "Zrozumienie sumy kątów w trójkącie to elementarz geometrii płaskiej."
    }
  ],
  4: [
    {
      id: "m4_1",
      category: "GEOMETRIA",
      narrativeText: "Pole siłowe chroniące rdzeń AI ma nietypowy, trójkątny kształt, co czyni je trudnym do przełamania tradycyjnymi metodami. Aby osłabić jego strukturę, musisz obliczyć jego całkowitą powierzchnię i znaleźć punkt rezonansowy. Jeśli spudłujesz, tarcza odbije Twój impuls prosto w Twój chip logiczny.",
      mathProblem: "Trójkątne pole siłowe ma podstawę o długości dokładnie 12 metrów oraz wysokość wynoszącą 8 metrów. Oblicz całkowitą powierzchnię tego pola w metrach kwadratowych, aby zidentyfikować najsłabszy punkt struktury pola Delta.",
      correctAnswer: "48",
      hintText: "Zastosuj wzór na pole trójkąta: (a * h) / 2. Czyli (12 * 8) / 2 = 96 / 2 = 48.",
      diagnosticFeedback: "Rozumienie geometrii płaskiej i wzorów na pola figur jest niezbędne przy analizie barier energetycznych."
    },
    {
      id: "m4_2",
      category: "GEOMETRIA",
      narrativeText: "Korytarz prowadzący do głównego procesora jest wyłożony kwadratowymi płytami reagującymi na nacisk. Musisz obliczyć obwód bezpiecznej strefy, aby nie aktywować wieżyczek strażniczych ukrytych w ścianach za panelami z pleksi. Każdy krok musi być obliczony z matematyczną precyzją, inaczej zostaniesz podziurawiony jak ser.",
      mathProblem: "Strefa bezpieczna ma kształt prostokąta o bokach 15 metrów i 10 metrów. Oblicz całkowity obwód tej strefy w metrach, aby wiedzieć, jak daleko możesz się poruszać bez ryzyka wykrycia przez sensory nacisku.",
      correctAnswer: "50",
      hintText: "Obwód prostokąta to 2 * (długość + szerokość). Czyli 2 * (15 + 10) = 2 * 25 = 50.",
      diagnosticFeedback: "Umiejętność obliczania obwodów figur pozwala na bezpieczne poruszanie się w obszarach monitorowanych."
    },
    {
      id: "m4_3",
      category: "PRAWDOPODOBIEŃSTWO",
      narrativeText: "System alarmowy losuje jeden z portów komunikacyjnych do zamknięcia. Musisz obliczyć szansę, że Twój port pozostanie otwarty. Jeśli szansa jest niska, musisz natychmiast przekierować pakiety na inną linię. To gra o wszystko.",
      mathProblem: "W Twoim hubie jest 10 portów, z których tylko 3 są bezpieczne przed wirusem. Jakie jest prawdopodobieństwo, że losowo wybrany port będzie bezpieczny? Podaj wynik w postaci ułamka dziesiętnego.",
      correctAnswer: "0.3",
      hintText: "Prawdopodobieństwo to liczba sukcesów (3) podzielona przez liczbę wszystkich możliwości (10). 3/10 = 0.3.",
      diagnosticFeedback: "Ocena prawdopodobieństwa jest kluczowa w procesach decyzyjnych AI."
    }
  ],
  5: [
    {
      id: "m5_1",
      category: "PRAWDOPODOBIEŃSTWO",
      narrativeText: "Dotarłeś do samego serca AI Delta. Maszyna nie walczy z Tobą fizycznie, lecz rzuca Ci wyzwanie logiczne oparte na czystym rachunku prawdopodobieństwa. Twoje życie zależy teraz od jednego rzutu kostką wirtualną, którego wynik musisz przewidzieć przed jego wykonaniem. AI obserwuje każdy Twój ruch neuronu.",
      mathProblem: "Rdzeń AI symuluje rzut dwiema standardowymi kostkami sześciennymi. Jakie jest prawdopodobieństwo, że suma wyrzuconych oczek wyniesie dokładnie 11? Podaj wynik w postaci ułamka nieskracalnego (np. 1/6).",
      correctAnswer: "1/18",
      hintText: "Wszystkich możliwych wyników rzutu dwiema kostkami jest 36 (6*6). Sumę 11 dają tylko dwie pary: (5,6) oraz (6,5). Zatem prawdopodobieństwo to 2/36, co po skróceniu daje 1/18.",
      diagnosticFeedback: "Zaawansowane umiejętności analityczne w zakresie rachunku prawdopodobieństwa są dowodem na najwyższy poziom synchronizacji z systemem."
    },
    {
      id: "m5_2",
      category: "PRAWDOPODOBIEŃSTWO",
      narrativeText: "System bezpieczeństwa losuje klucz dostępu z ogromnego zestawu danych. Musisz obliczyć szansę na trafienie w konkretny sektor, aby zsynchronizować swój dekoder z pulsem maszyny. To ostateczna próba Twojej intuicji matematycznej i zimnej krwi pod presją czasu.",
      mathProblem: "W cyfrowym bębnie maszyny znajduje się 20 kul ponumerowanych od 1 do 20. Jakie jest prawdopodobieństwo, że wylosowana zostanie kula z numerem będącym liczbą pierwszą? Podaj wynik jako ułamek nieskracalny (np. 1/4).",
      correctAnswer: "2/5",
      hintText: "Liczby pierwsze od 1 do 20 to: 2, 3, 5, 7, 11, 13, 17, 19. Jest ich 8. Prawdopodobieństwo to 8/20. Po skróceniu przez 4 otrzymujemy 2/5.",
      diagnosticFeedback: "Zrozumienie liczb pierwszych w połączeniu z prawdopodobieństwem to szczytowe osiągnięcie w tej sesji diagnostycznej."
    },
    {
      id: "m5_3",
      category: "GEOMETRIA",
      narrativeText: "Główny rdzeń to ogromny sześcian. Musisz obliczyć jego objętość, aby wiedzieć, ile ładunku logicznego potrzebujesz do jego przeciążenia. Jeśli podasz zbyt małą wartość, AI przetrwa. Jeśli zbyt dużą – zniszczysz cały wieżowiec razem ze sobą.",
      mathProblem: "Sześcienny rdzeń AI ma krawędź o długości 4 metrów. Oblicz jego całkowitą objętość w metrach sześciennych, aby precyzyjnie dobrać dawkę wirusa.",
      correctAnswer: "64",
      hintText: "Objętość sześcianu to V = a^3, czyli a * a * a. W tym przypadku 4 * 4 * 4 = 16 * 4 = 64.",
      diagnosticFeedback: "Obliczanie objętości brył to kluczowy element stereometrii."
    }
  ]
};
