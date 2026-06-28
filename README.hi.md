# pi-prompt-translate

`pi-prompt-translate` एक pi पैकेज है जो coding agent workflow को अंग्रेज़ी में रखते हुए pi को आपकी पसंदीदा भाषा में उपयोग करने देता है। यह सामान्य user prompt को agent शुरू होने से पहले अंग्रेज़ी में अनुवाद करता है, और केवल अंतिम assistant उत्तर को configured भाषा में वापस अनुवाद करता है।

## README भाषाएँ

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

## सुविधाएँ

- user prompts को pi agent तक पहुँचने से पहले अंग्रेज़ी में अनुवाद करता है।
- केवल अंतिम assistant उत्तर को target भाषा में अनुवाद करता है।
- वास्तविक execution, tool arguments और intermediate messages को अंग्रेज़ी में रखता है।
- slash commands या image वाले prompts का अनुवाद नहीं करता।
- current model, pi default model या dedicated model का उपयोग कर सकता है।
- failure होने पर मूल text के साथ सुरक्षित रूप से जारी रहता है।

## इंस्टॉलेशन

```bash
pi install npm:@kim05/pi-prompt-translate
# या एक बार चलाएँ:
pi -e npm:@kim05/pi-prompt-translate
```

## Commands

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Hindi
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## समर्थित target भाषाएँ

English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic और Hindi के लिए aliases समर्थित हैं। अन्य भाषा नाम भी जैसे लिखे गए हों वैसे स्वीकार किए जाते हैं।

## पैकेज

- npm: `@kim05/pi-prompt-translate`
- लाइसेंस: MIT
