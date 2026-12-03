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
- Chapter two shows Annie questions 1–4 and unlocks chapter three only after all four correct answers have been formally submitted, without individual article-read requirements. Questions 5–9 appear after that unlock; preserve earned reviews and drafts when updating older saves.

# Public search specificity

- Search complete names or meaningful clue combinations. Bare name fragments such as 静水 / 旅馆, a given name, or a surname must return no results in either language. Keep spacing, punctuation, word-order and common alias tolerance.
- Match explicit public search topics after the existing chapter/read gates; never fall back to scanning every article body, filenames or internal IDs. Keep private files and future sources out of results and highlights.
- Searchable terms remain static blue/bold text. Never add clickable search shortcuts or expose undiscovered query suggestions.

# Chapter three (GitHub Issue #2)

- Chinese chapter-three articles, four blog posts/comments, staff programme and four mystery-contact lines are the author’s final text. Preserve `handoff/chapter-03/issue-2.md` and the approved-copy fixture. Translate faithfully without extra story facts. Never reuse NEWS-031 for these articles.
- Nora questions 1–4 are choices. Questions 1 and 4 split surname/given name, use the full fixed candidate pools immediately and sort by English alphabetical order. Drafts never review themselves. Correct answers pass without individual document-read conditions. Preserve the chapter entry requirements independently.
- As soon as all three opening Nora draft answers are correct, automatically enable the original four-line `xueli.nora-blog` batch from ？？？ without Submit. Preserve the earned link after later edits and refresh. Formal notebook reviews and chapter completion still require Submit. Use the existing messenger queue, acceptance and once-only unread/chime mechanism. Never open the blog, change workspace, search the competition or fill an answer automatically.
- The blog is an actual simulated website inside the old-computer browser: internal `outside-window.blog.test` routes, home, archive, about, links, four details and comments. No real network navigation to .test. About me must not disclose the author.
- NEWS-016 becomes searchable after BLOG-04 is read and still needs a specific manual query. Bare names/surnames, hotel fragments, generic competition words, internal IDs, private filenames and later archives remain excluded.
- Nora 5–9 stay hidden until authored future chapters; all six people’s 10–11 remain closed until 54 real reviews exist. Formally submitting all four correct Nora answers opens the VIETY download window as the chapter-four entry. Correct drafts or only three reviews must not open it. Preserve all prior chapter drafts, reviews, app scroll, chat, language, sound and music preferences.

# VIETY download window

- Keep the entire window in the existing pixel style: flat colours, Fusion/Silkscreen fonts, square borders, the user-selected original 32px Star Pixel connected-people icon enlarged to 128px with crisp edges, and a stepped progress bar. Do not replace it with smooth illustration, gradients, rounded modern controls or a new story scene.
- The title, close button, one icon, VIETY name, download status and progress bar are the complete interface. Use `art/viety-app.png` as the shared VIETY app mark; it is the unchanged Star Pixel `application-community.png` selected by the user. Preserve its original colours and transparency, with no extra frame or generated replacement. Preserve mystery-contact dialogue verbatim.
- Start only once after four formal third-chapter reviews. Closing or returning to WeChat pauses progress; reopen from the VIETY button in the completed Nora notes. Refresh and language changes preserve progress. Completed older saves receive the new entry, but cached future state cannot bypass chapter checks. Downloading is simulated inside the game, with no real software download or installer execution.

# Existing shop directory and Annie's interview

- Keep the one directory with ID `directory`, content ID `P0-SHOP-01` and its legacy filename. The author-approved Birch/Oak Street directory and interview are from commits `d281cef` and `9de7d8d`. Preserve the four Birch Street businesses and six Oak Street businesses, including three closed shops. Do not add a directory page, history archive or Oak Street search shortcut.
- NEWS-024 ends with the author's Oak Street shop/helping sentence in both languages. Do not add bread or occupation hints to the interview. The player revisits the existing directory through Bluebird Photo, then searches Walker Bakery for NEWS-034. The two articles provide the Q4 clues; correct answers must pass even without reading them. Do not make choice availability or answer verification depend on article-read history.
- Preserve authored middle dots inside personal names. Remove non-name separators at their source; do not globally strip personal-name punctuation during display or packaging. Static search highlights must still recognise full personal names.
- The author's latest correction to `hotel-cleared-room` ends the apology with “对不起。” and “I'm sorry.” in place of the former claim that the matter was resolved. Retain the historical Issue #2 handoff while keeping the current copy fixture up to date.

# Chapter four (GitHub Issue #5 and author PDF)

- Implement only the thirteen public sources and five questions in Issue #5. The author supplied the complete first eleven articles in `第四章1.pdf`; its extracted text and SHA256 are recorded in `handoff/chapter-04/`. That PDF supersedes the incomplete recovery notes. Articles twelve and thirteen remain the exact Issue #5 Chinese copy. Preserve wording and punctuation, including apparent typos; English must match the same paragraphs without added story facts.
- Keep the deletion from `939b21d` in Annie's 2012 interview in both languages. Do not restore the claim about contacting Paul Miller's mother. Do not change chapter-two/three questions, answers, chapter gates or mystery-contact dialogue.
- Four formally reviewed Nora questions open the existing pixel download window. Only completed installation enables VIETY and chapter four. Put the installed VIETY icon immediately to the right of Files, leaving the remaining icons in their original vertical column. Preserve the approved original icon, pixel fonts, separate app readers, scrolling, sound and music.
- VIETY initially lists only the first six official introductions. The other seven require a manual full-name or clue search. Official sources and independent newspaper reports have distinct provenance and readers. The first Thomas Hudson article never names the New Life Programme; search his full name to find the independent report, then the programme and Paul Miller.
- VIETY has no search field, search results or separate search state. All searches use the original desktop Source search program. Preserve the VIETY introduction and article reader; its back button returns to Public information. Retire old VIETY query fields without overwriting the browser's query, reviews, drafts or reading positions.
- All five questions are fixed-pool choices from chapter entry. The fifth splits surname and given name and shares the existing name pools sorted by English. Correct answers pass without source-read conditions; drafts alone never certify reviews. All thirteen public sources are searchable after chapter entry without question or individual read prerequisites. Private files, partial names, internal IDs and future archives remain excluded.
- End chapter four with Paul Miller's homicide and the next person, Matthew Reed. No chapter-five content, secret internal files, supernatural notices or new mystery-contact messages are authorised by this task.

# Guided chapter-three lookup

- Use the author's implementation from `21371c6`: after Annie's four reviews, the persistent mystery-contact batch asks the player to search Stillwater Hotel again. The exact full hotel name returns only the anniversary programme in chapter three. The programme includes the award winner after its staff list; its read record unlocks the two incident reports, which full Nora Bell queries return together.
- Preserve the author's source and search gates; do not restore broad pre-programme access or replay the guide batch on refresh or old saves.
- Blog home and archive lists run from the oldest post to the newest: BLOG-01, BLOG-02, BLOG-03, BLOG-04. The contest post stays last; retain every article, comment and date.

- The final user-authored mystery-contact dialogue is from `d4a5647` / `9be9025`. Preserve its complete Chinese and English text verbatim, including its punctuation, pauses and wording. Do not regenerate, polish, combine or paraphrase these messages. Validate delivery against each authored batch and its stable message keys.
