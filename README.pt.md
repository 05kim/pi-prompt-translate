# pi-prompt-translate

`pi-prompt-translate` é um pacote pi que permite usar o pi no seu idioma preferido enquanto mantém o fluxo do agente de código em inglês. Ele traduz cada prompt normal para inglês antes do agente iniciar e traduz apenas a resposta final para o idioma configurado.

## Idiomas do README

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

## Recursos

- Traduz prompts de usuário para inglês antes do agente pi.
- Traduz apenas a resposta final do assistant para o idioma alvo.
- Mantém execução real, argumentos de ferramentas e mensagens intermediárias em inglês.
- Não traduz slash commands nem prompts com imagens.
- Pode usar o modelo atual, o modelo padrão do pi ou um modelo dedicado.
- Em caso de falha, continua com o texto original.

## Instalação

```bash
pi install npm:@kim05/pi-prompt-translate
# ou execute uma vez:
pi -e npm:@kim05/pi-prompt-translate
```

## Comandos

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Portuguese
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Idiomas de destino compatíveis

Há aliases para English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic e Hindi. Outros nomes de idioma também são aceitos como escritos.

## Pacote

- npm: `@kim05/pi-prompt-translate`
- Licença: MIT
