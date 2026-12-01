// Languages offered by the overlay's live transcription service.
export const TRANSCRIPTION_LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English (US)' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'pt-BR', label: 'Portuguese (Brazil)' },
  { value: 'it', label: 'Italian' },
  { value: 'nl', label: 'Dutch' },
  { value: 'hi', label: 'Hindi' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'zh-CN', label: 'Mandarin (Simplified)' },
  { value: 'zh-TW', label: 'Mandarin (Traditional)' },
  { value: 'ru', label: 'Russian' },
  { value: 'multi', label: 'Multilingual (English + Spanish)' },
];

/** @param {unknown} value */
export function isTranscriptionLanguage(value) {
  return TRANSCRIPTION_LANGUAGE_OPTIONS.some((option) => option.value === value);
}

/** @param {string | null | undefined} value */
export function normalizeTranscriptionLanguage(value) {
  return value && isTranscriptionLanguage(value) ? value : 'en';
}
