# System projektowy koncepcji

To punkty startowe, a nie jedyny słuszny styl. Jeśli firma ma prawdziwą markę (logo, kolor, krój pisma, które ktoś świadomie wybrał), zachowujesz ją i poprawiasz tylko sposób użycia. Wartości stąd bierzesz, gdy marki nie ma albo sama jest problemem (np. fioletowy gradient z kreatora).

## Palety według branży

Każda paleta ma pięć ról: tło strony, powierzchnię (karty), tekst główny, tekst drugorzędny i akcent. Kontrasty są sprawdzone: tekst główny ≥ 14:1, drugorzędny ≥ 5:1, akcent na tle ≥ 5:1. Kolumna „Na akcencie” mówi, jakiego koloru tekstu użyć na przycisku w kolorze akcentu.

| Branża | Tło | Powierzchnia | Tekst | Tekst 2 | Akcent | Na akcencie |
| --- | --- | --- | --- | --- | --- | --- |
| Gastronomia, piekarnie, kawiarnie | #faf6ef | #ffffff | #2a2118 | #6b5d4f | #b4441c terakota | biały |
| Budowa, remonty, warsztaty, transport | #f4f4f2 | #ffffff | #1d1f21 | #55595e | #a84f05 rdza | biały |
| Beauty, fryzjer, spa, kosmetyka | #faf7f5 | #ffffff | #2b2326 | #6e6266 | #8c4a5a wino | biały |
| Medycyna, fizjoterapia, weterynaria, dentysta | #f6f9f9 | #ffffff | #14232a | #4c5f66 | #0f6b6b morski | biały |
| Prawo, finanse, księgowość, nieruchomości | #f7f7f5 | #ffffff | #191b1f | #52565e | #1f3a5f granat | biały |
| IT, software, agencje, startupy | #fafafa | #ffffff | #16171a | #565a62 | #2f5bd3 kobalt | biały |
| Ogrody, rolnictwo, eko, zoologia | #f5f6f0 | #ffffff | #1e231b | #565e50 | #3f6b2f mech | biały |
| Sport, siłownie, e-sport (ciemny) | #121212 | #1b1b1b | #f1f1ef | #a7a7a2 | #d7f04a limonka | czarny |
| Edukacja, przedszkola, kursy | #fbf9f4 | #ffffff | #232129 | #5d5a66 | #22609e błękit | biały |

- Ramki i linie podziału: kolor tekstu głównego z przezroczystością 8–12%.
- Kolory statusów, tylko gdy coś znaczą: sukces #2f7d4f, błąd #c23b30, ostrzeżenie #a86b00.
- Akcent zajmuje kilka procent ekranu: główny przycisk, aktywny element, jedna ważna liczba. Nie robisz z niego tła sekcji.
- Ciemny motyw robisz tylko wtedy, gdy oryginał był ciemny i pasuje to do branży. Wtedy głębię dają kolejne odcienie powierzchni, nie cienie.
- Fioletu i gradientów fiolet–niebieski nie używasz, chyba że to naprawdę kolor marki.

## Kroje pisma (wszystkie z polskimi znakami, darmowe, Google Fonts)

| Charakter | Krój główny | Opcjonalnie do dużych nagłówków |
| --- | --- | --- |
| Rzeczowy, techniczny | Inter, IBM Plex Sans, Manrope | IBM Plex Mono do liczb i cen |
| Ciepły, rodzinny | DM Sans, Figtree, Work Sans | Fraunces albo Lora |
| Elegancki, usługi premium | Source Sans 3, Manrope | Newsreader, Source Serif 4 |
| Odważny, młodzieżowy | Space Grotesk, Bricolage Grotesque | — |

Ładujesz tylko używane wagi, np. `family=DM+Sans:wght@400;500;600&display=swap`. Przed wyborem kroju sprawdź na koncepcji, czy „Zażółć gęślą jaźń” wyświetla się jednym fontem.

## Skala tekstu

| Rola | Desktop | Telefon | Interlinia | Waga |
| --- | --- | --- | --- | --- |
| Nagłówek główny (H1) | 48–64 px | 34–40 px | 1,05–1,12 | 500–600 |
| Nagłówek sekcji (H2) | 32–40 px | 26–30 px | 1,15 | 500–600 |
| Tytuł karty (H3) | 20–22 px | 18–20 px | 1,3 | 500–600 |
| Wstęp pod H1 | 18–20 px | 17–18 px | 1,55 | 400 |
| Tekst | 16–17 px | 16 px | 1,6 | 400 |
| Drobny tekst, podpisy | 13–14 px | 13–14 px | 1,45 | 400 |

- Nagłówki od 40 px mogą mieć lekko zmniejszone odstępy między literami (−0,01 do −0,02 em). Mały tekst nigdy.
- Ceny i liczby: `font-variant-numeric: tabular-nums`, jeden format w całej stronie, np. „1 290 zł”.

## Odstępy

Skala: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px.

- Wewnątrz przycisku i małych elementów: 8–16.
- Między elementami jednej grupy (tytuł i tekst karty): 8–12.
- Między grupami (karty obok siebie): 16–24.
- Między sekcjami: 64–96 na desktopie, 48–64 na telefonie.
- Margines boczny strony: 24 na telefonie, 32–48 na desktopie. Treść w kontenerze 1120–1200 px.

## Elementy

- **Przyciski**: wysokość 44–48 px, padding poziomy 20–24, zaokrąglenie 8–10 px. Główny wypełniony akcentem, drugi z ramką lub jako link. Na telefonie główny przycisk może mieć całą szerokość.
- **Karty**: zaokrąglenie 12–16 px, padding 24, tło powierzchni, ramka 1 px. Cień najwyżej `0 1px 2px rgba(0,0,0,.05)`.
- **Zagnieżdżone zaokrąglenia**: wewnętrzne = zewnętrzne − odstęp (np. karta 16 i padding 8 → zdjęcie w środku 8).
- **Ikony**: inline SVG w jednym stylu (liniowe, kreska 1,5–2, rozmiar 20 px), kolor tekstu drugorzędnego.
- **Formularze**: etykieta nad polem, pole 44–48 px wysokości, widoczny stan focus (obrys w kolorze akcentu, 2 px).
- **Focus z klawiatury**: `:focus-visible { outline: 2px solid <akcent>; outline-offset: 2px; }`.

## Układ pierwszego ekranu (hero)

Wybierz jeden z trzech wariantów według materiału, jaki ma firma:

1. **Mają dobre zdjęcie** (lokal, produkt, efekt pracy): tekst po lewej, zdjęcie po prawej zajmuje 50–60% szerokości. Na telefonie zdjęcie pod przyciskami.
2. **Mają świetne, szerokie zdjęcie**: zdjęcie na całą szerokość, tekst w spokojnej części kadru, na lekkim przyciemnieniu tylko pod tekstem.
3. **Nie mają zdjęć**: duży nagłówek i krótki tekst, a obok konkretny element z ich oferty zbudowany w HTML, np. karta cennika, godziny otwarcia z mapą dojazdu albo trzy kroki współpracy.

Pod nagłówkiem zawsze: jedna główna akcja, najwyżej jedna dodatkowa. Dla firm lokalnych główną akcją jest najczęściej telefon.

## Ruch

- Jedna krzywa: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Najechanie i kliknięcie: 150 ms, zmiana koloru lub tła.
- Pojawienie się głównej treści przy ładowaniu: 400 ms, przesunięcie 8 px w górę z przezroczystości, odstęp 60 ms między elementami. Tylko raz, tylko na pierwszym ekranie.
- `@media (prefers-reduced-motion: reduce)` wyłącza wszystko poza zmianą koloru.
- Animujesz tylko `opacity`, `transform`, `color`, `background-color`, `border-color`.
