# Chapter Eight implementation

The full approved text is preserved in `issue-7.md`, `approved-copy.zh.json` and the paired `translations.en.json`. Later author instructions override the original Issue where they differ: names or surnames plus codes in either order, a Chapter Seven Important files folder, hidden first-search praise, Tired during the final letter, and explicit retry controls for both bad endings.

There are fourteen separate records. None joins the public web collection. Chapter Eight search uses only those records; names, nouns and codes alone return no results. Its stored discovery chain is independent of the Chapter One to Seven search history. Four VT-4-OBS queries return four distinct people and records. Chapter Seven sources remain available in the first Important files folder, without being added to Chapter Eight search. Opened internal records are copied to Internal records; the final letter enters Private letters only after its last paragraph has been read. These earned copies retain their original provenance and remembered file-reader positions. Unseen records never appear in folder listings.

The approved Chapter Seven record still calls its experiment VT-017. Its text is unchanged. A name plus VT-017 is a query-only compatibility alias for the canonical VT-107 follow-up; bare codes still do not work. The hidden praise requires the canonical full-name VT-107 first search. No added narrative explains this compatibility rule.

Opening the final letter does not reveal the identity question. The actual last paragraph must be visible in the foreground computer reader. Only then does the existing notebook panel open. It has five independent circular choices and one submit action. Zero cannot submit, all five reach the four authored declaration lines, and any other nonempty subset reaches the exact eighteen-line Bad End 2 dialogue and black screen. An explicit retry returns to the selection checkpoint. Bad End 1 returns to its invitation checkpoint with the saved remaining time, retaining all three already-played voices.

All existing save keys and chapter numbers remain. Chapter Eight fields are additive and revalidated on restore. The true-ending hook is `snowley:true-ending` with `{chapter:8,ending:'true'}`; it does not invent a battle or a later ending. Dialogue remains editable in `chapter-eight-copy.js`. This is a static game: player visibility gates are not server authorization or encryption.

## Build and verify

From the repository root:

```sh
node design-previews/xueli-21-chapter-01/build-playtest.mjs
node design-previews/xueli-21-chapter-01/build-chapter-eight-review.mjs
node design-previews/xueli-21-chapter-01/build-chapter-seven-eight-review.mjs
node --test design-previews/xueli-21-chapter-01/*.test.mjs
node design-previews/xueli-21-chapter-01/chapter-eight.browser.mjs
npm run build
npm test
npx playwright test --project=v2 tests/v2-chat.spec.mjs
```

The regular full-game entry remains `design-previews/xueli-pc-playtest/notebook-v1.html`. `chapter8.html` is an optional Chapter Eight review checkpoint with independent `snowley-chapter-eight-review:*` saves; `chapter7-to-8.html` starts before all Chapter Seven discovery and uses `snowley-chapters-seven-eight-playtest:*`. Neither overwrites production or older checkpoint saves. The Chapter Seven checkpoint preserves its absolute twenty-minute countdown on refresh and restarts at Chapter Seven only after a confirmed restart. `SNOWLEY_PREVIEW_DIR` can point the browser check at a different build directory, and `SNOWLEY_EVIDENCE_DIR` selects its report/screenshot directory.

The preview base had the latest approved Chapter Seven runtime compiled into its HTML but older editable source. That corresponding source was restored before Chapter Eight work. `baseline-parity.json` records the verified runtime and CSS identity against preview commit `4a634d65a82b1736e87ae943893dd075f4e51762`; no new voice processing or Chapter Seven copy was introduced by this task.
