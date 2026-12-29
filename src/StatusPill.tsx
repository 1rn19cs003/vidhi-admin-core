import { Badge } from './Badge.js';
import { plainWords, StatusWords, Tone } from './words.js';

const TONES: Record<Tone, string | undefined> = {
  good: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  bad: 'border-red-200 bg-red-50 text-red-700',
  waiting: 'border-amber-200 bg-amber-50 text-amber-800',
  plain: undefined,
};

/** A status in plain words, coloured by whether it is fine, waiting or a problem. Hover for its meaning. */
export function StatusPill({ status, words }: { status: string; words: StatusWords }) {
  const word = words[status];
  return (
    <span title={word?.meaning}>
      <Badge className={word && TONES[word.tone]}>{word?.label ?? plainWords(status)}</Badge>
    </span>
  );
}
