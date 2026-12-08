// Stable story-event files select a recording in the current interface language.
export const CHAPTER_SEVEN_VOICE_VARIANTS={
 'audio/voice/stephen_vitie_voice.mp3':{zh:'audio/voice/stephen_vitie_voice.mp3',en:'audio/voice/stephen_vitie_voice.en.mp3'},
 'audio/voice/stephen_vitie_second.mp3':{zh:'audio/voice/stephen_vitie_second.mp3',en:'audio/voice/stephen_vitie_second.en.mp3'},
 'audio/voice/stephen_vitie_invitation.mp3':{zh:'audio/voice/stephen_vitie_invitation.mp3',en:'audio/voice/stephen_vitie_invitation.en.mp3'},
};
export const CHAPTER_SEVEN_VOICE_FILES=Object.values(CHAPTER_SEVEN_VOICE_VARIANTS).flatMap(variants=>[variants.zh,variants.en]);
export const chapterSevenVoiceFile=(file,lang)=>CHAPTER_SEVEN_VOICE_VARIANTS[file]?.[lang==='en'?'en':'zh']||file;
