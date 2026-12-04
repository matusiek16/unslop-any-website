# Zdjęcia i grafika w koncepcji

Klienci kupują od ludzi i miejsc, które widzą. Najlepsza grafika na stronie małej firmy to prawdziwe zdjęcie jej pracy, a nie ozdobnik.

## Kolejność wyboru

1. **Zdjęcia z ich strony.** W koncepcji linkujesz je po publicznym adresie z `snapshot.json → images` (nie pobierasz). Wybierz najlepsze 2–4: efekt pracy, wnętrze, produkt, zespół przy pracy. Pomijaj loga partnerów, ikony i miniatury.
2. **Element zbudowany w HTML z ich treści.** Gdy zdjęć brak albo są słabe: karta cennika, godziny i adres z przyciskiem „Wyznacz trasę”, oś „jak wygląda współpraca” w trzech krokach, ocena z Google z liczbą opinii (tylko jeśli jest na ich stronie).
3. **Wygenerowany obraz.** Tylko gdy masz narzędzie do generowania obrazów, a użytkownik się zgodził. Oznacz go w raporcie jako „ilustracja poglądowa”. Nie generujesz obrazów udających prawdziwe miejsce, zespół ani realizacje firmy, bo to wprowadza w błąd.
4. **Puste miejsce.** Szary prostokąt o właściwych proporcjach z podpisem „tu zdjęcie z realizacji”. Lepsze niż zdjęcie stockowe.

## Jak ustawić zdjęcie

- `object-fit: cover` i `aspect-ratio` (np. 4/3 albo 3/2), żeby kadr był stały na każdym ekranie.
- Zaokrąglenie jak karty (12–16 px) albo zdjęcie na całą szerokość bez zaokrągleń. Nie mieszaj obu na jednej stronie.
- Tekst na zdjęciu tylko na spokojnej części kadru, z gradientem przyciemniającym od dołu: `linear-gradient(to top, rgba(0,0,0,.55), transparent 60%)`. To jedyny dozwolony gradient: z czerni w przezroczystość, nie z koloru w kolor.
- Galeria: siatka 2–3 kolumn, równe odstępy, bez karuzeli.

## Czego nie wstawiasz

- Zdjęć stockowych z uściskiem dłoni, garniturami, laptopem i kawą, wskazującym palcem na tablicę.
- Abstrakcyjnych kul, plam, siatek 3D, robotów, mózgów z obwodów.
- Ikon w każdej sekcji tylko po to, żeby „coś było”.
- Grafik z napisami wtopionymi w obraz. Tekst zawsze jest tekstem w HTML.

## Prompt do generatora (gdy go używasz)

Opisz miejsce i materiał z branży, światło, kadr i miejsce na tekst. Bez ludzi z twarzami, bez napisów, bez logo:

> Wnętrze małej piekarni rano, drewniany blat z bochenkami na lnianej ściereczce, mąka w powietrzu w smudze światła z okna po lewej, ciepła i naturalna kolorystyka, fotografia reportażowa, obiektyw 35 mm, dużo spokojnego miejsca po prawej stronie kadru, bez ludzi, bez napisów, poziomo 3:2.
