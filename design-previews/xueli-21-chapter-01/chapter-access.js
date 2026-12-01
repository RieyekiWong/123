// These predicates describe verified game events, never a caller's chapter number.
export const ACCESS_REVISION = 'progressive-discovery-v1';
export const INTRO_ID = 'local-investigation-note';
// completed is written only by formal review, and revalidated on save restoration.
export const chapter1Verified = state => state.completed === true;
export const chapter2IntroAvailable = state => chapter1Verified(state);
export const chapter2Started = state => chapter1Verified(state) && state.read.includes(INTRO_ID);
export function discoveryStage(state) {
  if(!chapter1Verified(state))return 0;
  if(!chapter2Started(state))return 1;
  if(!state.read.includes('NEWS-007'))return 2;
  if(!state.read.includes('NEWS-018'))return 3;
  return 4;
}
const sourceStage = Object.freeze({'NEWS-007':2,'NEWS-017':3,'NEWS-018':3,'NEWS-004':4,'NEWS-024':4,'NEWS-034':4,'NEWS-011':4,'NEWS-012':4});
export function discoveredWebSource(state,id) {
  return Object.hasOwn(sourceStage,id) && discoveryStage(state) >= sourceStage[id];
}
