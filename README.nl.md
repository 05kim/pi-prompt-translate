# pi-prompt-translate

`pi-prompt-translate` is een pi-pakket waarmee je pi in je voorkeurstaal kunt gebruiken terwijl de coding-agent workflow Engels blijft. Het vertaalt normale gebruikersprompts naar Engels voordat de agent start en vertaalt alleen het uiteindelijke assistant-antwoord terug naar de ingestelde taal.

## README-talen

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

## Functies

- Vertaalt gebruikersprompts naar Engels vóór de pi-agent.
- Vertaalt alleen het finale assistant-antwoord naar de doeltaal.
- Houdt echte uitvoering, toolargumenten en tussenberichten in het Engels.
- Vertaalt geen slash commands of prompts met afbeeldingen.
- Kan het huidige model, het standaard pi-model of een speciaal model gebruiken.
- Valt bij fouten veilig terug op de originele tekst.

## Installatie

```bash
pi install npm:@kim05/pi-prompt-translate
# of één keer uitvoeren:
pi -e npm:@kim05/pi-prompt-translate
```

## Commando's

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Dutch
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Ondersteunde doeltalen

Er zijn aliases voor English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic en Hindi. Andere taalnamen worden ook geaccepteerd zoals geschreven.

## Pakket

- npm: `@kim05/pi-prompt-translate`
- Licentie: MIT
