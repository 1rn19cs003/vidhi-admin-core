/** How a status should look: fine, a problem, waiting for someone, or neutral. */
export type Tone = 'good' | 'bad' | 'waiting' | 'plain';

export interface StatusWord {
  label: string;
  tone: Tone;
  /** Shown when hovering the pill, and in the page guide. */
  meaning?: string;
}

/** Each app's own words, by the status code its server sends. */
export type StatusWords = Record<string, StatusWord>;

export interface GuideItem {
  /** Shown as a status, with its meaning from the app's words. */
  status?: string;
  /** Shown as a button in this colour. */
  button?: 'primary' | 'secondary' | 'success' | 'danger';
  name?: string;
  meaning?: string;
}

export interface GuideGroup {
  title: string;
  items: GuideItem[];
}

/** "PANDIT_NO_SHOW" as "Pandit no show", for codes without a word of their own. */
export function plainWords(code: string) {
  const words = code.replaceAll('_', ' ').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
