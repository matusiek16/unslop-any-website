---
name: unslop-any-website
description: Bierze link do dowolnej publicznej strony, zapisuje to, co widzi zwykły odwiedzający (zrzuty, treść, automatyczne wykrycie „AI slopu” i błędów), robi audyt, projektuje poprawioną koncepcję strony, renderuje filmik przed/po (styl „Naprawiłem Twoją stronę” / „I fixed your website”, suwak albo podział ekranu), obrazek do posta, wycenę w PDF i gotowe wiadomości do właściciela. Użyj, gdy użytkownik wpisuje /unslop-any-website <url>, prosi o „unslop strony”, audyt i wycenę poprawek strony, filmik przed/po, ofertę dla firmy ze słabą stroną albo szukanie klientów na redesign. Also use for "unslop this website", "I fixed your website video", "website redesign pitch", "quote for website fixes".
argument-hint: "<url> [--video ifixed|classic|split|all] [--lang pl|en] [--package quick|unslop|rebuild] [--go] [--no-video] [--no-quote] [--owner-ok]"
---

# Unslop Any Website

Z linku do strony robisz gotowy pakiet sprzedażowy: audyt, koncepcję poprawionej strony, filmik przed/po, wycenę i wiadomość do właściciela. Użytkownik sprzedaje usługi poprawy stron, a Ty przygotowujesz mu materiały tak, żeby właściciel strony od razu zobaczył różnicę.

Folder tego skilla oznaczam jako `<skill>`, a skrypty leżą w `<skill>/scripts`. Potrzebne są Node 18+, Playwright z przeglądarką i ffmpeg (ten tylko do filmików). Gdy czegoś brakuje, skrypt wypisze, co doinstalować. Najprościej wtedy uruchomić `/unslop-setup`.

## Zasady (legalnie i uczciwie)

1. **Tylko to, co widzi odwiedzający.** Jedna publiczna strona otwarta jak w zwykłej przeglądarce. Bez logowania, bez obchodzenia paywalli, captchy i blokad, bez zgadywania ukrytych adresów, bez pobierania plików z serwera. `capture.mjs` czyta `robots.txt` i zatrzymuje się, gdy ścieżka jest zablokowana. `--owner-ok` dodajesz tylko wtedy, gdy użytkownik napisze, że właściciel się zgodził.
2. **Nowy kod, nie kopia.** Koncepcję piszesz od zera z widocznych treści. Nie kopiujesz CSS ani skryptów oryginału. Teksty, logo i zdjęcia należą do właściciela: koncepcja służy tylko do pokazania jemu, a zdjęcia linkujesz po publicznym adresie, nie zapisujesz ich.
3. **Koncepcja jest oznaczona.** `after/index.html` ma `<meta name="robots" content="noindex">` i komentarz, że to koncepcja. Filmik i obrazek mają etykietę „Koncepcja”. Nie publikujesz jej pod adresem, który można pomylić ze stroną firmy.
4. **Publiczne posty tylko za zgodą.** Do wiadomości dla właściciela filmik może pokazywać domenę. Do posta w social mediach tylko za zgodą właściciela albo z `--anon`. Uprzedź, że `--anon` ukrywa domenę w napisach, ale nie zamazuje logo na zrzutach.
5. **Wysyłka ofert.** W Polsce i w UE niezamówiona informacja handlowa mailem, SMS-em czy w wiadomości prywatnej zwykle wymaga wcześniejszej zgody. Najpierw przygotowujesz więc krótką wiadomość z pytaniem, czy właściciel chce zobaczyć koncepcję, a ofertę dopiero na „tak”. To nie jest porada prawna. Niczego nie wysyłasz sam.
6. **Bez zmyślania.** Nie wymyślasz opinii, liczb klientów, nagród ani wyników. Brakujące fakty trafiają do raportu jako pytania do klienta.

## Argumenty

Pierwszy argument to URL (sama domena też zadziała). Flagi:

| Flaga | Działanie |
| --- | --- |
| `--video ifixed` (domyślnie) | pionowy filmik 9:16 „Naprawiłem Twoją stronę”: czerwone ramki na błędach, fala zmian, wynik, plansza z ceną |
| `--video classic` | poziomy 16:9: przewijanie „przed”, suwak, przewijanie „po” |
| `--video split` | przed i po obok siebie |
| `--video all` | ifixed pionowo i w kwadracie, classic i split |
| `--no-video`, `--no-quote` | pomija filmik albo wycenę |
| `--lang en` | filmik, wycena i wiadomości po angielsku |
| `--package quick\|unslop\|rebuild` | wymusza pakiet |
| `--go` | bez pytania o akceptację karty projektu |
| `--owner-ok` | właściciel się zgodził, więc blokada w robots.txt jest tylko ostrzeżeniem |
| `--music plik.mp3` | podkład do filmiku (tylko muzyka, do której użytkownik ma prawa) |

## Konfiguracja

Dane sprzedawcy i cennik są w `~/.unslop/config.json`, a jeśli go nie ma, w `<skill>/config.example.json`. Gdy w configu nie ma `name` i `email`, zaproponuj `/unslop-setup`. Bez tych danych plansza końcowa filmiku i wycena będą bez kontaktu.

## Przebieg `/unslop-any-website <url>`

Wszystko trafia do `./unslop/<domena>/`:

```
before/            zrzuty desktop i telefon, snapshot.json
audit.md           audyt dla właściciela
brief.md           karta projektu
after/index.html   koncepcja
after/shots/       zrzuty koncepcji i jej wynik
fixes.json         etykiety poprawek i cena do filmiku
video/*.mp4        filmiki
compare-*.png      obrazek przed/po
quote.json, quote.pdf
pitch.md           wiadomości
```

### 1. Zapis strony

```bash
node <skill>/scripts/capture.mjs <url> unslop/<domena>/before
```

Skrypt wypisze wynik 0–100 i sygnały. Kod wyjścia 3 oznacza blokadę w robots.txt: wtedy kończysz i mówisz to użytkownikowi. Obejrzyj narzędziem Read `desktop-fold.png`, `mobile-fold.png` i górę `desktop-full.png`, a potem przeczytaj `snapshot.json`. Oceniasz to, co widać na zrzutach, a lista sygnałów jest tylko podpowiedzią.

### 2. Audyt

Przejdź po kolei [references/checklist.md](references/checklist.md), porównując ze zrzutami. Usuń fałszywe alarmy skryptu z `before/snapshot.json` (`desktop.signals` / `mobile.signals`), np. „słaby kontrast” na makiecie produktu albo gradient, który jest prawdziwą marką. Potem przelicz wynik:

```bash
node <skill>/scripts/capture.mjs unslop/<domena>/before --rescore
```

Zapisz `audit.md` w języku właściciela strony:

- **Wynik** i jedno zdanie oceny.
- **5–8 problemów** według wagi, każdy w jednej linii: co, gdzie i co właściciel na tym traci (kolumna „Strata” z listy).
- **3 szybkie poprawki** z dokładnymi wartościami.
- **1–2 mocne strony**, które warto zachować.

Ton ma być konkretny i życzliwy. Audyt czyta właściciel, więc bez wyśmiewania.

Zakres zmian dobierasz według wyniku:
- **poniżej 60**: pełna przebudowa wyglądu, pakiet `unslop` albo `rebuild`,
- **60–85**: poprawki w ramach obecnej marki, pakiet `quick`,
- **powyżej 85 i strona dobrze wygląda**: powiedz to uczciwie, zaproponuj najwyżej trzy drobiazgi i zapytaj, czy w ogóle robić ofertę.

### 3. Karta projektu

Zapisz `brief.md`, pięć linii wyprowadzonych z treści strony:

- **Klient firmy**: kto kupuje i w jakiej sytuacji („rodzice szukający przedszkola w okolicy”).
- **Obietnica**: co klient dostaje, jednym zdaniem, słowami firmy.
- **Ton**: trzy konkretne przymiotniki („rzetelny, spokojny, lokalny”). Słowa nowoczesny, profesjonalny, kompleksowy i premium są zabronione, bo pasują do każdej firmy.
- **Paleta i krój**: wiersz z [references/design-system.md](references/design-system.md) albo prawdziwa marka firmy, jeśli ją ma.
- **Wyróżnik**: jeden detal, który powtarza się na stronie i należy tylko do tej firmy (np. godziny wypieku przy piekarni, numer uprawnień przy elektryku, mapka dojazdu przy warsztacie).

Pokaż audyt i kartę użytkownikowi i zapytaj o akceptację (narzędziem do pytań, jeśli je masz). Pomijasz ten krok przy `--go`.

### 4. Koncepcja `after/index.html`

Jeden plik HTML z CSS w środku, bez frameworków. Google Fonts można używać. Ma działać na desktopie i telefonie. Zachowujesz sekcje, ich kolejność, nazwę firmy, ofertę i dane kontaktowe: zmieniasz wykonanie, nie biznes.

Pracujesz w tej kolejności, za każdym razem obejmując całą stronę:

1. **Czytelność**: kontrast, rozmiar tekstu, długość linii.
2. **Hierarchia**: pierwszy ekran z jednym przekazem i jedną główną akcją (warianty hero w `design-system.md`).
3. **Kolor**: paleta z karty, akcent tylko na głównych akcjach, bez gradientów kolor–kolor, poświat i plam.
4. **Typografia**: krój z karty z polskimi znakami, skala z `design-system.md`, wagi 400–600.
5. **Teksty**: konkret zamiast pustych słów, przyciski mówią, co się stanie, bez wykrzykników. Używasz faktów ze strony, nie dopisujesz nowych.
6. **Elementy**: przyciski, karty i formularze według `design-system.md`. Emoji zamieniasz na ikony SVG albo usuwasz. Telefon i e-mail jako klikalne linki.
7. **Obrazy**: według [references/visuals.md](references/visuals.md).
8. **Telefon**: meta viewport, nic szerszego niż ekran, przyciski ≥ 44 px, przycisk „Zadzwoń” łatwo dostępny.
9. **Ruch**: bez zapętlonych animacji, najwyżej jedno delikatne wejście, `prefers-reduced-motion`.

W `<head>` dodaj `<meta name="robots" content="noindex">` i komentarz `<!-- Koncepcja dla <domena>, przygotował(a) <config.name>. To nie jest oficjalna strona. -->`. Na koniec test: gdyby zamienić nazwę firmy na inną z tej samej branży, czy strona dalej by pasowała? Jeśli tak, mocniej wykorzystaj wyróżnik i prawdziwe treści.

Zrzuty i kontrola (najwyżej trzy rundy):

```bash
node <skill>/scripts/capture.mjs unslop/<domena>/after/index.html unslop/<domena>/after/shots
```

Obejrzyj `desktop-fold.png` i `mobile-fold.png`. Wynik powinien wynosić co najmniej 85. Wszystko, co zostało z audytu, poprawiasz.

### 5. Filmik

Zapisz `fixes.json` z 4–5 krótkimi etykietami (do ok. 22 znaków) tego, co faktycznie poprawiłeś, i ceną:

```json
{ "fixes": ["Czytelny kontrast", "Bez emoji i gradientów", "Konkretny nagłówek", "Działa na telefonie"], "price": "od 2 490 zł", "cta": "Chcesz taką zmianę?" }
```

Opcjonalny klucz `"hook"` zamienia tekst otwierający.

```bash
node <skill>/scripts/video.mjs unslop/<domena> --style ifixed
node <skill>/scripts/video.mjs unslop/<domena> --style classic
node <skill>/scripts/video.mjs unslop/<domena> --style split --format square
```

Opcje: `--format vertical|wide|square`, `--view desktop|mobile`, `--lang en`, `--music plik`, `--anon`, `--preview` (podgląd w oknie, tylko na komputerze z ekranem).

Wyciągnij 4–6 klatek (`ffmpeg -ss <s> -i plik.mp4 -frames:v 1 klatka.png`) i obejrzyj je. Sprawdź, czy napisy nie nachodzą na siebie, czy ramki trafiają w błędy i czy plansza końcowa ma kontakt. Chybione ramki usuń ze `snapshot.json`, uruchom `--rescore` i wyrenderuj ponownie.

### 6. Obrazek przed/po

```bash
node <skill>/scripts/compare.mjs unslop/<domena> --format post
```

Formaty: `post` (1080×1350), `story` (1080×1920), `wide` (1920×1080).

### 7. Wycena

Pakiet z `pricing.packages` w configu: `quick` przy wyniku 60–85, `unslop` przy 35–60, `rebuild` poniżej 35 albo przy poważnych problemach technicznych (brak HTTPS, brak widoku mobilnego). `--package` ma pierwszeństwo. Zapisz `quote.json` (schemat na górze `scripts/quote.mjs`): `intro` w dwóch zdaniach, 3–5 `findings` z audytu, `items` z pakietem i tylko sensownymi dodatkami, `days`, `validDays: 14`, numer `RRRR/MM/NNN`.

```bash
node <skill>/scripts/quote.mjs unslop/<domena>
```

### 8. Wiadomości

Na podstawie [templates/pitch-pl.md](templates/pitch-pl.md) albo [templates/pitch-en.md](templates/pitch-en.md) zapisz `pitch.md`: pierwszą wiadomość z pytaniem o zgodę (kanał według `snapshot.json → contact`), wiadomość po „tak” z materiałami, jedno przypomnienie i szkic rozmowy telefonicznej. W każdej wiadomości jeden konkretny problem i jedno pytanie. Podstaw prawdziwe dane.

### 9. Raport

Krótko: wynik przed i po, 3 największe zmiany, pakiet i cena, pytania do właściciela, lista plików z pełnymi ścieżkami. Przypomnij, że wiadomości wysyła sam użytkownik.

## Tryby

Komendy pluginu uruchamiają ten skill w trybie. Robisz kroki danego trybu, a brakujące wcześniejsze kroki uzupełniasz.

| Komenda | Kroki |
| --- | --- |
| `/unslop-audit <url>` | 1–2 i ocena szansy sprzedaży (niska, średnia, wysoka) |
| `/unslop-fix <url lub folder>` | 1–4 |
| `/unslop-video <url lub folder> [styl] [format]` | 5 |
| `/unslop-compare <folder> [format]` | 6 |
| `/unslop-quote <folder> [pakiet]` | 7 |
| `/unslop-pitch <folder> [kanał] [język]` | 8 |
| `/unslop-leads <plik lub adresy>` | krok 1 z `--quick` dla każdego adresu (najwyżej 25, po kolei), potem `unslop/leads.csv` |
| `/unslop-followup <folder> <odpowiedź>` | następna wiadomość |
| `/unslop-case-study <folder>` | post o realizacji |
| `/unslop-setup` | config i instalacja zależności |

### Leady

Dla każdego adresu: `capture.mjs <url> unslop/<domena>/before --quick`. Potem `unslop/leads.csv` z kolumnami `domena, wynik, szansa, top_problemy, email, telefon, social, robots`. Szansa jest wysoka przy wyniku poniżej 50 i znalezionym kontakcie, średnia przy 50–75, niska powyżej 75 albo bez kontaktu. Strony zablokowane i nieodpowiadające pomijasz. Na końcu pokaż 5 najlepszych leadów i napisz, od którego zacząć.
