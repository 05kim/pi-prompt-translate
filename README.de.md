# pi-prompt-translate

`pi-prompt-translate` ist ein pi-Paket, mit dem du pi in deiner bevorzugten Sprache verwenden kannst, während der Coding-Agent-Workflow auf Englisch bleibt. Normale Benutzerprompts werden vor dem Start des Agenten ins Englische übersetzt; nur die finale Antwort wird in die konfigurierte Zielsprache übersetzt.

## README-Sprachen

- [English](./README.md)
- [한국어](./README.ko.md)
- [日本語](./README.ja.md)
- [中文](./README.zh.md)
- [Español](./README.es.md)
- [Français](./README.fr.md)
- [Deutsch](./README.de.md)
- [Italiano](./README.it.md)
- [Português](./README.pt.md)
- [Русский](./README.ru.md)
- [Nederlands](./README.nl.md)
- [Polski](./README.pl.md)
- [Türkçe](./README.tr.md)
- [Tiếng Việt](./README.vi.md)
- [ไทย](./README.th.md)
- [Bahasa Indonesia](./README.id.md)
- [العربية](./README.ar.md)
- [हिन्दी](./README.hi.md)

## Funktionen

- Übersetzt Benutzerprompts vor dem pi-Agenten ins Englische.
- Übersetzt nur die finale Assistant-Antwort in die Zielsprache.
- Hält echte Ausführung, Tool-Argumente und Zwischenmeldungen auf Englisch.
- Übersetzt keine Slash Commands und keine Prompts mit Bildern.
- Kann das aktuelle Modell, das pi-Standardmodell oder ein dediziertes Modell verwenden.
- Fällt bei Fehlern sicher auf den Originaltext zurück.

## Installation

```bash
pi install npm:@kim05/pi-prompt-translate
# oder einmalig ausführen:
pi -e npm:@kim05/pi-prompt-translate
```

## Befehle

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang German
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Unterstützte Zielsprachen

Aliases werden für English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic und Hindi unterstützt. Andere Sprachnamen werden ebenfalls unverändert akzeptiert.

## Paket

- npm: `@kim05/pi-prompt-translate`
- Lizenz: MIT
