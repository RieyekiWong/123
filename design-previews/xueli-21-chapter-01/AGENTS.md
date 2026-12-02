# Old-computer audio

- Keep the existing mouse-click sound in `desktop-audio.js` as the standard for future old-computer controls. Do not replace its timbre unless the user asks.
- Typing uses the separate keycap sound, only in editable old-computer text fields. Avoid extra sounds on IME commits, navigation keys, shortcuts and programmatic input.
- Reuse the existing interaction-sound switch and persisted `clickSound` preference. Preserve prior mute settings and the investigation/chat saves.
- Each page entry and confirmed sample restart starts background music at Tired from zero, without an opening quiet interval. Keep the music volume and switch preferences, the 100–190 second gaps after songs end, and uninterrupted playback across in-game window switches.

# Chapter messages

- Post-chapter guidance comes from ？？？. Keep GGbond's existing opening and already-received historical messages; do not send new chapter reports from GGbond.
- Route notebook message links to the real desktop messenger, never to the old simplified GG template. New accepted contacts must be visible in the conversation list.
- Register real chapter completions in `chapter-mail.js`; notify once per verified chapter with a persistent unread reminder and the message chime. Repeated submissions, individual lines and refreshes must not replay the chime. Preserve mute settings.

# English localization

- The town name 雪梨 is **Snowley**; use **Snowley Weekly** for 雪梨镇周刊. Keep legacy storage keys, file paths and compatibility aliases stable.
- Treat the user's latest supplied Chinese articles as the authoritative copy. Translate those paragraphs, titles and captions directly into English in the same update; do not reuse obsolete English, add plot facts or expand the articles.
- Keep names, dates, mail headers and clues aligned between languages. Preserve the original Chinese text, answers and progress rules.

# Investigation notebook presentation

- Keep the localized notebook title and questions. Do not add a separate decorative English `CHAPTER` line above them.
- Do not add narrative disclaimers to investigation notebooks, including explanations that reviewing a plan does not prove arrival. Keep necessary operating instructions concise.
- Chapter two shows Annie questions 1–4 and unlocks chapter three only after all four have been formally verified against their read sources. Questions 5–9 appear after that unlock; preserve earned reviews and drafts when updating older saves.

# Public search specificity

- Search complete names or meaningful clue combinations. Bare name fragments such as 静水 / 旅馆, a given name, or a surname must return no results in either language. Keep spacing, punctuation, word-order and common alias tolerance.
- Match explicit public search topics after the existing chapter/read gates; never fall back to scanning every article body, filenames or internal IDs. Keep private files and future sources out of results and highlights.
- Searchable terms remain static blue/bold text. Never add clickable search shortcuts or expose undiscovered query suggestions.
