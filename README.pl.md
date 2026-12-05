# Unslop Any Website

**Plugin do Claude Code dla osób, które sprzedają poprawki stron.** Wklejasz link i dostajesz audyt, koncepcję poprawionej strony, filmik „Naprawiłem Twoją stronę”, wycenę w PDF i gotowe wiadomości do właściciela.

[English → README.md](README.md)

<p align="center"><img src="examples/media/demo-ifixed.gif" width="300" alt="Strona z błędami dostaje czerwone ramki, a potem zmienia się w poprawioną wersję"></p>

```
/unslop-any-website https://jakas-firma.pl
```

## Co dostajesz

- **Zrzuty** z komputera i telefonu, czyli tylko to, co widzi odwiedzający. Skrypt respektuje `robots.txt` i nigdzie się nie loguje.
- **Audyt z wynikiem 0–100**: gradienty, emoji zamiast ikon, poświaty, puste slogany („kompleksowe usługi na najwyższym poziomie”), słaby kontrast, za małe przyciski, brak widoku mobilnego, brak HTTPS. Przy każdym problemie jest napisane, ile kosztuje właściciela.
- **Koncepcję** w jednym pliku HTML, z paletami dla branż, krojami z polskimi znakami i widokiem mobilnym.
- **Filmiki**: `ifixed` (pionowy, czerwone ramki, fala zmian, wynik i plansza z ceną), `classic` (suwak) i `split` (obok siebie).
- **Obrazek przed/po** w formatach post, story i 16:9.
- **Twoją cenę i Twoją markę**: zanim cokolwiek wyrenderuje, Claude pyta, jaką cenę wystawić (Twój pakiet albo własna kwota, opcjonalnie rabat). Filmiki i obrazki mają znak wodny z Twoją nazwą lub logo, a na koncepcji jest delikatny powtarzany napis, żeby klient nie oddał jej komuś innemu do wdrożenia.
- **Wycenę w PDF** z Twoimi pakietami, rabatem, netto, VAT, brutto i warunkami płatności.
- **Wiadomości**: pierwsza z pytaniem o zgodę, oferta po „tak”, przypomnienie, skrypt rozmowy telefonicznej i odpowiedzi na obiekcje.

## Komendy

| Komenda | Co robi |
| --- | --- |
| `/unslop-any-website <url>` | wszystko naraz |
| `/unslop-audit <url>` | audyt i ocena szansy sprzedaży |
| `/unslop-fix <url>` | koncepcja strony |
| `/unslop-video <folder> [ifixed\|classic\|split\|all]` | filmiki |
| `/unslop-compare <folder> [post\|story\|wide]` | obrazek przed/po |
| `/unslop-quote <folder> [quick\|unslop\|rebuild]` | wycena PDF |
| `/unslop-price <folder> [kwota] [rabat]` | zmiana ceny lub rabatu i ponowny render filmików i wyceny |
| `/unslop-pitch <folder> [email\|dm\|linkedin\|telefon]` | wiadomości |
| `/unslop-leads <plik z adresami>` | audyt do 25 stron i ranking leadów w CSV |
| `/unslop-followup <folder> <odpowiedź klienta>` | następna wiadomość |
| `/unslop-case-study <folder>` | post na LinkedIn, karuzela, opis do TikToka |
| `/unslop-setup` | Twoje dane, cennik i instalacja zależności |

## Instalacja

```bash
claude plugin marketplace add matusiek16/unslop-any-website
```

```bash
claude plugin install unslop-any-website@unslop-any-website
```

Potem otwórz nową sesję Claude Code i uruchom `/unslop-setup`.

Wymagania: Node 18+ i ffmpeg do filmików.

## Uczciwe zasady

- Plugin otwiera jedną publiczną stronę jak zwykła przeglądarka. Zatrzymuje się, gdy `robots.txt` blokuje ścieżkę.
- Koncepcja to nowy kod. Treści, logo i zdjęcia należą do właściciela strony, więc pokazujesz ją jemu.
- W UE niezamówiona oferta wysłana mailem lub w wiadomości prywatnej zwykle wymaga zgody. Szablony zaczynają od pytania o zgodę. To nie jest porada prawna.
- Publiczne posty z cudzą stroną publikuj tylko za zgodą właściciela albo z flagą `--anon`.

## Licencja

MIT © matusiek16
