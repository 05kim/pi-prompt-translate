# pi-prompt-translate

`pi-prompt-translate`, kodlama ajanı iş akışını İngilizce tutarken pi'yi tercih ettiğiniz dilde kullanmanızı sağlayan bir pi paketidir. Normal kullanıcı prompt'larını ajan başlamadan önce İngilizceye çevirir ve yalnızca son assistant yanıtını yapılandırılan dile çevirir.

## README dilleri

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

## Özellikler

- Kullanıcı prompt'larını pi ajanına gitmeden önce İngilizceye çevirir.
- Yalnızca final assistant yanıtını hedef dile çevirir.
- Gerçek yürütmeyi, araç argümanlarını ve ara mesajları İngilizce tutar.
- Slash command'ları ve resimli prompt'ları çevirmez.
- Mevcut modeli, pi varsayılan modelini veya özel bir modeli kullanabilir.
- Hata durumunda güvenli şekilde özgün metne döner.

## Kurulum

```bash
pi install npm:@kim05/pi-prompt-translate
# veya bir kez çalıştır:
pi -e npm:@kim05/pi-prompt-translate
```

## Komutlar

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Turkish
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Desteklenen hedef diller

English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic ve Hindi için alias desteği vardır. Diğer dil adları da yazıldığı gibi kabul edilir.

## Paket

- npm: `@kim05/pi-prompt-translate`
- Lisans: MIT
