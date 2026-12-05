---
description: "Zmienia cenę lub rabat i od nowa renderuje filmiki i wycenę"
argument-hint: "<folder> [kwota lub pakiet] [rabat]"
---

Użyj skilla `unslop-any-website`. Przeczytaj `fixes.json` i `quote.json` z podanego folderu. Jeśli w argumentach nie ma nowej ceny, zapytaj o nią jak w kroku 4a, pokazując obecną cenę. Zaktualizuj `price` w `fixes.json` oraz `items` i `discount` w `quote.json`, a potem wyrenderuj ponownie wszystkie filmiki, które są w `video/` (te same style i formaty), i wycenę (`quote.mjs`). Na koniec podaj starą i nową kwotę netto i brutto.

Argumenty: $ARGUMENTS
