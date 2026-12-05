---
description: "Ustawia Twoje dane, kolor i cennik oraz instaluje Playwright i sprawdza ffmpeg"
argument-hint: ""
---

Przygotuj skill `unslop-any-website` do pracy.

1. **Zależności.** Sprawdź `node -v` (wymagane 18+) i `ffmpeg -version`. Jeśli w `~/.unslop/node_modules` nie ma Playwrighta, zapytaj o zgodę i zainstaluj go poleceniem: `mkdir -p ~/.unslop && cd ~/.unslop && (test -f package.json || npm init -y) && npm install playwright && npx playwright install chromium`. Jeśli brakuje ffmpeg, podaj komendę dla systemu użytkownika (macOS `brew install ffmpeg`, Ubuntu `sudo apt install ffmpeg`, Windows `winget install ffmpeg`).
2. **Config.** Jeśli `~/.unslop/config.json` nie istnieje, skopiuj go z `config.example.json` w folderze skilla. Zapytaj (narzędziem do pytań, jeśli jest) o: imię lub nazwę firmy, e-mail, telefon, stronę, nick w social media, kolor akcentu, język domyślny, walutę, VAT (czy ceny są netto) ceny i czasy trzech pakietów (quick, unslop, rebuild), warunki płatności (np. „50% zaliczki, 50% po odbiorze”), czy Claude ma za każdym razem pytać o cenę (`askPrice`) oraz o znak wodny: tekst (domyślnie marka lub imię), ścieżkę do logo (PNG lub SVG, opcjonalnie), róg (domyślnie prawy dolny) i czy dodawać powtarzany napis na koncepcji (`tile`). Tam, gdzie użytkownik nic nie poda, zostaw obecne wartości. Zapisz plik i pokaż podsumowanie.
3. **Test.** Uruchom `node <skill>/scripts/capture.mjs https://example.com ~/.unslop/test --quick` i potwierdź, że działa.

Argumenty: $ARGUMENTS
