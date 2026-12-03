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

- Preserve the thirteen public sources in Issue #5, and add the three exact approved news articles from `handoff/chapter-04/author-extra-news-and-dialogue.md`, for sixteen sources total. The original first eleven articles came from `第四章1.pdf`; twelve and thirteen retain Issue #5 Chinese copy. Preserve wording and punctuation, including apparent typos; English must match the same paragraphs without added story facts.
- Keep the deletion from `939b21d` in Annie's 2012 interview in both languages. Do not restore the claim about contacting Paul Miller's mother. Preserve Annie's first four required answers and every Nora question. Annie 5 and 6 now accept the precise Pinewood Road address and Viety Church, with optional reviews retained across saves; they never gate chapters three or four. All earlier mystery-contact dialogue stays verbatim.
- Four formally reviewed Nora questions open the existing pixel download window. Only completed installation enables VIETY and chapter four. Put the installed VIETY icon immediately to the right of Files, leaving the remaining icons in their original vertical column. Preserve the approved original icon, pixel fonts, separate app readers, scrolling, sound and music.
- VIETY initially lists only the first six official introductions. The other seven require a manual full-name or clue search. Official sources and independent newspaper reports have distinct provenance and readers. The first Thomas Hudson article never names the New Life Programme; search his full name to find the independent report, then the programme and Paul Miller.
- VIETY has no search field, search results or separate search state. All searches use the original desktop Source search program. Preserve the VIETY introduction and article reader; its back button returns to Public information. Retire old VIETY query fields without overwriting the browser's query, reviews, drafts or reading positions.
- Initially show only the first four VIETY questions. Reading the homicide article CH4-13 reveals question five, with the full surname/given-name pools sorted by English. Merely searching the case is insufficient. Preserve valid fifth-question reviews from older saves, including their visible reviewed question. Available questions need no additional read conditions; drafts alone never certify reviews. All sixteen public sources are searchable at chapter entry independently of questions or messages. Private files, partial names, internal IDs and future archives remain excluded.
- Send the one exact multiline mystery-contact message five minutes after the first chapter-four entry, independent of question two. Persist its start time, once-earned readiness and the existing chapter-mail/chat delivery keys. Refresh, language switches and WeChat visits must not restart it, duplicate it, force a workspace change, or gate news access. Keep the author's blank lines and punctuation; do not add the answer to Annie 6.
- Use the three supplied chapter-four PNG originals without captions or pixel edits: CH4-13 before the article body, CH4-14 after paragraph two and CH4-12 after paragraph four. Keep normal article width and the existing image viewer. Preserve the Daniel Mercer to Thomas lookup added by `08f47e4`.
- End chapter four with Paul Miller's homicide and the next person, Matthew Reed. The later author-approved chapter-five scope is specified below; preserve all earlier copy and chapter conditions.

# Guided chapter-three lookup

- Use the author's implementation from `21371c6`: after Annie's four reviews, the persistent mystery-contact batch asks the player to search Stillwater Hotel again. The exact full hotel name returns only the anniversary programme in chapter three. The programme includes the award winner after its staff list; its read record unlocks the two incident reports, which full Nora Bell queries return together.
- Preserve the author's source and search gates; do not restore broad pre-programme access or replay the guide batch on refresh or old saves.
- Blog home and archive lists run from the oldest post to the newest: BLOG-01, BLOG-02, BLOG-03, BLOG-04. The contest post stays last; retain every article, comment and date.

- The final user-authored mystery-contact dialogue is from `d4a5647` / `9be9025`. Preserve its complete Chinese and English text verbatim, including its punctuation, pauses and wording. Do not regenerate, polish, combine or paraphrase these messages. Validate delivery against each authored batch and its stable message keys.


# Chapter five complete authored mainline

- Use the author's Chapter Five PDF for the first three news articles and the exact subsequent Frank Davis article for the optional fourth. Preserve all Chinese wording and paragraph punctuation, including apparent typos. English must follow the same copy without additional story facts. The Frank article changes no notebook answer or progression rule.
- Five formal VIETY reviews unlock chapter five. The exact supplied mystery-contact opening supplies the first news attachment; do not invent an installer speech. The author’s latest steering requests an automatic pixel police-terminal download immediately after the five formal chapter-four reviews, using the VIETY installer presentation and preserving progress when closed or in WeChat. The installed icon belongs directly below VIETY and uses original 32px Star Pixel network-server artwork. Retain the neutral program attachment as a resume/open entry, independently of the real news-filing interaction. Preserve previously installed v30/v31 terminals without replaying the download. Keep both attachments and notifications persistent and once-only without forcing a WeChat switch.
- News one requires an actual saved filing action into My Documents / Unresolved cases after reading. Other public documents retain the existing automatic filing after reading. Never change a source's public/private provenance because it has been read or filed.
- The police terminal has only Case files, Evidence records and Internal mail. Use only the authored final PDF case/personnel files and complaint email, plus the exact Markdown 0711 email. Do not add optional page-nine stories. Its separate evidence index is never part of the public browser search collection. Keep its document, query and scroll separate from other apps.
- The latest author explicitly approved EV-0716 black wallet (In storage), EV-0717 car keys (Returned), EV-0718 gas station surveillance videotape (Lost) and the existing EV-0719 silver pocket recorder (Destroyed). EV searches return all four, and full codes and current states appear in each detail page. Preserve EV-0719's four history rows verbatim; do not invent histories, owners or case numbers for the three new items.
- The author requested short item descriptions, then removed the gas-station argument association. Its entire description is now “加油站监控系统保存的录像带。” with the matching short English translation. Do not restore the deleted sentence.
- Question one retains fixed 2007 and separate blank, complete month 1–12 / day 1–31 dropdowns; correct date is June 2. Question two is a single choice with the four plain item names; the gas station videotape is correct. No option includes state information and no hidden reading conditions apply to correct answers. Preserve both reviews, drafts, old single-question saves, all earlier progress, audio and music.
- The latest `mainline-six-questions.md` and `第五章 (1).pdf` authorise all six mandatory questions. Q3 is Alan Price, Q4 Brian Cole, Q5 Lake District Facilities Management Company and Q6 Technological Baptism. Use complete shared surname/given pools for both person questions, precise organisation and existing activity choices, correctness-only formal review, and require all six for chapter-six access. Do not develop chapter-six story content.
- All public news uses the original browser. The terminal's case, evidence and mail sections have separate explicit keyword indices and query memories. Full names, 07-0526, CP-0602, 043 and 0711 resolve to their authored records; dispatch case 0711 is not 07-0711. Public search never returns private cases or mail.
- Finish reading the 0711 supplemental email before emitting the one exact help message and work-notice attachment. Merely opening the email, guessing answers or submitting questions must not trigger it. Preserve both cries for help, paragraph breaks and the exact PDF work notice approved by Alan Price. Do not force a workspace switch or reveal the attachment earlier.
- The author's subsequent steering explicitly changes Annie questions 7 and 8 only: Q7 asks where the 2007 bus was scheduled to go, uniquely Old Lake District, never the North Shore repair station. Q8 retains the supplied dispute-officer prompt and verifies Reed / Matthew in two full shared name selectors. Both are optional cross-chapter backfill, with no chapter-five review or read gate. Preserve the other nine questions and the first-four chapter requirements.
- `person-name-options.js` is the shared complete library for these cross-chapter officer and Matthew person questions. Existing earlier chapter-specific pools and all previous answers stay intact.

# Chapter five optional side sources and software sound

- The author subsequently approved three optional public sources: the Ellie Pitt cat story, the public cat-burglar wanted notice, and the Georgia James disappearance story. Preserve their exact authored copy, including apparent typos. They add no notebook question or progression condition. Keep all existing search results and public/private chapter gates.
- Use the supplied original gas-station image for the Georgia story after paragraph two and the supplied intercepted-bus image for CH5-07 after paragraph three. No extra captions or rewritten prose.
- Both pixel software downloads use the unmodified Kenney Interface Sounds confirmation_002.wav (CC0) once when progress first reaches 100. Honour the existing persisted interaction-sound switch. Never restart background music or replace the current click/typing sounds.
