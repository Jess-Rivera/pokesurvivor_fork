---
title: "Spanish text becomes English whenever a slice touches it, toward zero Spanish in the game files (Jess)"
date: 2026-12-01
issues: [206, 207]
area: docs
canonical: "CLAUDE.md, \"English-native i18n\""
---
# 2026-12-01: Spanish goes as we touch it (Jess)

- [Approved] The end goal is zero Spanish anywhere in the game files.
- [Approved] When a slice touches a screen or piece that shows an inherited Spanish string, that string is replaced by
  its English (the current lang-en.js value, so what the player sees does not change). Its lang-en.js entry is removed
  once nothing else uses it.
- [Approved] In a touched file, every Spanish comment is replaced by an English one (no Spanish comment stays).
- [Approved] A Spanish or unclear identifier the slice touches is renamed to a descriptive English name that says its
  intent, only after reading every place it is used, and every use is renamed with it.
- [Approved] The public SEO site folders (guia/, novedades/ ...) are not in this fork and never will be; the links
  that still point at them are dead code to remove.
- [Approved] Spanish is retired as a language: the Spanish option goes, and English is the only language.

Supersedes the "leave inherited Spanish literals as is" part of decision 2026-10-17-english-native-development.
Canonical: CLAUDE.md, "English-native i18n"
