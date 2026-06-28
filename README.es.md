# pi-prompt-translate

`pi-prompt-translate` es un paquete de pi que permite usar pi en tu idioma preferido mientras mantiene el flujo del agente de código en inglés. Traduce cada prompt normal a inglés antes de iniciar el agente y traduce solo la respuesta final al idioma configurado.

## Idiomas del README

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

## Funciones

- Traduce prompts de usuario a inglés antes de enviarlos al agente de pi.
- Traduce solo la respuesta final del assistant al idioma objetivo.
- Mantiene la ejecución real, argumentos de herramientas y mensajes intermedios en inglés.
- No traduce slash commands ni prompts con imágenes.
- Puede usar el modelo actual, el modelo predeterminado de pi o un modelo dedicado.
- Si una traducción falla, continúa de forma segura con el texto original.

## Instalación

```bash
pi install npm:@kim05/pi-prompt-translate
# o ejecutar una vez:
pi -e npm:@kim05/pi-prompt-translate
```

## Comandos

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Spanish
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Idiomas objetivo admitidos

Se admiten aliases para English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic e Hindi. Otros nombres de idioma también se aceptan tal como se escriben.

## Paquete

- npm: `@kim05/pi-prompt-translate`
- Licencia: MIT
