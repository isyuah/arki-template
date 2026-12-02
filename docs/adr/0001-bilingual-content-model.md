# Bilingual content model: Chinese source, optional English, no fallback

Arki is bilingual, but writing every post twice is too costly. Chinese is the source language at `/`, English is optional at `/en/`; a Post or Project has one Chinese source entry and at most one English Translation linked by a translation key. The English site lists only entries that have an English Translation, never falls back to Chinese, and never fills gaps with machine translation. This keeps each language edition readable and SEO-clean, at the cost of a sparser English site until more translations exist.
