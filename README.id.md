# pi-prompt-translate

`pi-prompt-translate` adalah paket pi yang memungkinkan Anda memakai pi dalam bahasa pilihan sambil menjaga workflow coding agent tetap berbahasa Inggris. Paket ini menerjemahkan prompt pengguna biasa ke bahasa Inggris sebelum agent berjalan, lalu hanya menerjemahkan jawaban akhir assistant ke bahasa yang dikonfigurasi.

## Bahasa README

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

## Fitur

- Menerjemahkan prompt pengguna ke bahasa Inggris sebelum pi agent.
- Hanya menerjemahkan jawaban akhir assistant ke bahasa target.
- Menjaga eksekusi nyata, argumen tool, dan pesan perantara dalam bahasa Inggris.
- Tidak menerjemahkan slash command atau prompt dengan gambar.
- Dapat memakai model saat ini, model default pi, atau model khusus.
- Jika gagal, aman kembali ke teks asli.

## Instalasi

```bash
pi install npm:@kim05/pi-prompt-translate
# atau jalankan sekali:
pi -e npm:@kim05/pi-prompt-translate
```

## Perintah

```text
/prompt-translate on
/prompt-translate off
/prompt-translate status
/prompt-translate lang Indonesian
/prompt-translate model current
/prompt-translate model default
/prompt-translate model <provider>/<model>
/prompt-translate debug on
/prompt-translate debug off
/prompt-translate reset
```

## Bahasa target yang didukung

Alias didukung untuk English, Korean, Japanese, Chinese, Spanish, French, German, Italian, Portuguese, Russian, Dutch, Polish, Turkish, Vietnamese, Thai, Indonesian, Arabic, dan Hindi. Nama bahasa lain juga diterima apa adanya.

## Paket

- npm: `@kim05/pi-prompt-translate`
- Lisensi: MIT
