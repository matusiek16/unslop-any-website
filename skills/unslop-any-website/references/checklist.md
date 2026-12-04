# Lista kontrolna audytu

Przechodzisz stronę tak, jak zrobi to klient właściciela: najpierw pierwszy ekran, potem przewijanie, potem telefon. Każdy punkt ma objaw, poprawkę i to, co właściciel na tym traci. Ostatnią kolumnę wykorzystujesz w audycie i w wiadomościach, bo właściciela obchodzą klienci, nie piksele.

Waga: **3** problem psuje sprzedaż od razu, **2** wyraźnie obniża zaufanie, **1** drobiazg do poprawy przy okazji.

## 1. Pierwsze 5 sekund

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Nagłówek wita zamiast mówić, co firma robi („Witamy na naszej stronie”, „Lider na rynku od 1998”) | Nagłówek: co, dla kogo, gdzie. „Remonty łazienek w Poznaniu, z terminem w umowie” | Gość nie wie w 3 sekundy, czy trafił dobrze, i wraca do Google | 3 |
| Slider z kilkoma slajdami, które same się przewijają | Jeden mocny ekran z jednym zdjęciem i jednym przekazem | Nikt nie czeka na trzeci slajd, a najważniejszy przekaz często na nim jest | 2 |
| Brak przycisku akcji na pierwszym ekranie albo kilka równorzędnych przycisków | Jedna główna akcja (Zadzwoń, Umów wizytę, Zamów wycenę) i najwyżej jedna dodatkowa | Klient nie wie, co ma zrobić dalej | 3 |
| Zdjęcie stockowe: uścisk dłoni, uśmiechnięty zespół w garniturach, laptop na biurku | Prawdziwe zdjęcie z firmy, efekt pracy, produkt. Gdy go nie ma, czysty układ bez zdjęcia | Strona wygląda jak tysiąc innych i traci wiarygodność | 2 |
| Baner cookies zasłania pół ekranu | Mały pasek na dole z dwoma równymi przyciskami | Pierwsze wrażenie to blokada | 1 |
| Pop-up z newsletterem lub promocją zaraz po wejściu | Usunąć albo pokazać dopiero po przewinięciu, jako pasek | Irytacja i szybkie wyjście | 2 |

## 2. Czytelność

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Szary lub kolorowy tekst na kolorowym tle, kontrast poniżej 4,5:1 | Ciemny tekst na jasnym tle albo odwrotnie, kontrast co najmniej 4,5:1, a dla dużych nagłówków 3:1 | Starsze osoby i każdy na telefonie w słońcu po prostu nie przeczyta oferty | 3 |
| Tekst na zdjęciu bez przyciemnienia | Tekst obok zdjęcia albo na spokojnej, ciemnej części kadru | Nagłówek ginie w tle | 2 |
| Tekst główny mniejszy niż 16 px na telefonie | 16–18 px, interlinia 1,5–1,7 | Trzeba powiększać palcami | 2 |
| Bardzo długie linie tekstu na szerokim ekranie | 60–75 znaków w linii, czyli kontener ok. 36–42 rem | Oko gubi się przy przejściu do następnej linii | 1 |
| Całe akapity wersalikami, kursywą albo wyśrodkowane | Normalna wielkość liter, wyrównanie do lewej | Wolniejsze czytanie, efekt krzyku | 1 |

## 3. Kolor i efekty („AI slop” i przesada)

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Gradienty fioletowo-niebieskie lub różowo-fioletowe na tłach, przyciskach, nagłówkach | Jednolite tło, jeden kolor akcentu z branży | Strona wygląda na wygenerowaną w 5 minut, więc klient zakłada, że firma też idzie na skróty | 2 |
| Tekst wypełniony gradientem | Jednolity kolor tekstu | Gorsza czytelność, efekt taniego szablonu | 2 |
| Poświaty (glow), neonowe obramowania, kolorowe cienie | Brak poświat, cień neutralny i delikatny albo żaden | Wrażenie gry komputerowej zamiast firmy | 2 |
| Rozmyte plamy koloru i „kule” za treścią | Usunąć | Dekoracja, która nic nie mówi | 1 |
| Szkło (rozmyte, półprzezroczyste karty) wszędzie | Zwykła karta z jasnym tłem i cienką linią | Gorszy kontrast, wolniejsze telefony | 1 |
| Pięć różnych kolorów przycisków i ramek | Jeden akcent dla głównej akcji, reszta neutralna | Nic się nie wyróżnia, więc nic nie jest ważne | 2 |
| Kolory sprzeczne z branżą: kancelaria w neonach, piekarnia w zimnym granacie | Paleta dobrana do branży z `design-system.md` | Niespójny charakter firmy | 1 |

## 4. Typografia

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Więcej niż dwa kroje pisma | Jeden krój do wszystkiego, ewentualnie drugi tylko do dużych nagłówków | Chaos | 2 |
| Krój bez polskich znaków, a ą, ę, ś wyświetlają się innym fontem | Krój z pełnym zestawem latin-ext, lista w `design-system.md` | Wygląda niechlujnie i nieprofesjonalnie | 2 |
| Nagłówki bardzo grube (800–900), wszystko pogrubione | Wagi 400–600, hierarchia przez rozmiar | Krzykliwość, brak hierarchii | 1 |
| Kilkanaście różnych rozmiarów tekstu | Skala 5–6 rozmiarów | Strona wygląda na sklejoną z kawałków | 1 |
| Małe etykiety WERSALIKAMI z dużym rozstrzeleniem | Zwykła wielkość liter | Szablonowy wygląd | 1 |

## 5. Ikony i grafika

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Emoji jako ikony w menu, kartach, nagłówkach (🚀 ✨ 🔥 💎 ✅) | Jeden zestaw ikon liniowych albo brak ikon | Najmocniejszy sygnał „wygenerowane przez AI” | 2 |
| Ikony z różnych zestawów, w różnych rozmiarach i kolorach | Jeden zestaw, jeden rozmiar, kolor tekstu | Bałagan | 1 |
| Logo jako mały, rozmazany obrazek | Logo w SVG albo nazwa firmy złożona fontem | Brak profesjonalizmu | 2 |
| Numer telefonu lub adres jako obrazek | Zwykły tekst z linkiem `tel:` i `mailto:` | Na telefonie nie da się kliknąć, żeby zadzwonić | 3 |
| Mapa Google na pół ekranu, która przechwytuje przewijanie | Mały statyczny podgląd mapy z linkiem „Wyznacz trasę” | Gość utyka w mapie | 1 |

## 6. Teksty

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Puste słowa: kompleksowy, profesjonalny, innowacyjny, najwyższa jakość, indywidualne podejście, rewolucyjny, unlock, seamless | Konkret: liczba, termin, gwarancja, przykład | Każda firma pisze to samo, więc nikt w to nie wierzy | 2 |
| Wykrzykniki w nagłówkach i przyciskach | Zwykłe zdanie | Efekt nachalnej reklamy | 1 |
| Przyciski „Kliknij tutaj”, „Więcej”, „Wyślij” | Co się stanie: „Zamów wycenę”, „Zobacz menu”, „Zadzwoń: 600 100 200” | Mniej kliknięć | 2 |
| Brak cen lub widełek tam, gdzie klienci ich szukają | Choćby „od … zł” albo przykładowe pakiety | Klient dzwoni do konkurencji, która podała cenę | 2 |
| Opinie bez imienia i źródła, „1000+ zadowolonych klientów” bez dowodu | Opinie z Google z imieniem i datą albo usunąć | Brak zaufania, a w skrajnym wypadku problem prawny | 2 |
| Literówki, mieszanka angielskiego i polskiego | Poprawić, jeden język | Nieprofesjonalnie | 1 |

## 7. Układ i odstępy

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Przypadkowe odstępy: tu ciasno, tam pusta dziura | Skala odstępów z `design-system.md`, wewnątrz grupy mniej niż między grupami | Strona wygląda na niedokończoną | 1 |
| Wszystko wyśrodkowane, sekcja pod sekcją, identyczne karty po trzy | Zróżnicowany układ: tekst obok zdjęcia, jedna duża karta i dwie mniejsze | Szablon jak z kreatora | 1 |
| Brak wyraźnego końca strony: stopka bez kontaktu | Stopka z telefonem, adresem, godzinami, NIP | Klient, który doczytał do końca, nie ma, co zrobić | 2 |
| Menu z dziesięcioma pozycjami | 4–6 pozycji, reszta w stopce | Trudno znaleźć najważniejsze | 1 |

## 8. Telefon

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Brak meta viewport, strona pomniejszona jak na komputerze | `<meta name="viewport" content="width=device-width, initial-scale=1">` i układ mobilny | Większość ruchu lokalnych firm to telefony | 3 |
| Strona przewija się na boki | Nic szerszego niż ekran | Wrażenie zepsutej strony | 3 |
| Przyciski i linki mniejsze niż 44 px | Min. 44×44 px, odstępy między linkami | Trafia się w zły link | 2 |
| Brak klikalnego numeru telefonu na górze | Przycisk „Zadzwoń” w nagłówku lub przyklejony na dole | Utracone telefony, a dla usług lokalnych to główny kanał | 3 |

## 9. Technika i zaufanie

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Brak HTTPS, przeglądarka pokazuje „Niezabezpieczona” | Certyfikat SSL (zwykle darmowy u hostingodawcy) | Część osób ucieka od razu, Google obniża pozycję | 3 |
| Wolne ładowanie (> 3 s), zdjęcia po kilka MB | Kompresja i formaty WebP/AVIF, lazy loading | Utrata gości jeszcze przed załadowaniem | 2 |
| Brak tytułu i opisu strony dla Google, zdjęcia bez opisu alt | Unikalny `<title>`, meta description, alt | Słabsza widoczność w Google | 1 |
| Stopka „© 2016”, nieaktualne aktualności, martwe linki | Bieżący rok, usunięte stare wpisy | Wygląda, jakby firma nie działała | 2 |
| Brak danych firmy: NIP, adres, regulamin, polityka prywatności | Dodać w stopce | Brak zaufania, a w sklepie obowiązek prawny | 2 |
| Menu restauracji lub cennik tylko w PDF | Treść na stronie, PDF najwyżej jako dodatek | Na telefonie PDF się nie otwiera albo jest nieczytelny | 2 |

## 10. Ruch

| Objaw | Poprawka | Strata | Waga |
| --- | --- | --- | --- |
| Pulsujące, mrugające i zapętlone animacje | Brak ruchu w spoczynku | Rozprasza i męczy | 1 |
| Każda sekcja wlatuje z innej strony przy przewijaniu | Najwyżej delikatne pojawienie się głównej treści | Strona wydaje się wolna | 1 |
| Powiększanie kart po najechaniu, efekty „sprężyny” | Zmiana koloru tła lub ramki po najechaniu | Tani efekt | 1 |

## Kiedy powiedzieć „ta strona jest w porządku”

Jeśli pierwsze 5 sekund, czytelność, telefon i technika są bez wag 3 i 2, strona nie potrzebuje redesignu. Napisz to uczciwie i zaproponuj najwyżej trzy drobiazgi. Szczera ocena buduje Twoją wiarygodność bardziej niż wciskanie usługi.
