'use client';

import { useState } from 'react';
import { VARIANT_CLASSES } from './Button.js';
import { StatusPill } from './StatusPill.js';
import { GuideGroup, GuideItem, StatusWords } from './words.js';

/** Explains every button, status and figure on a page. Hidden until someone clicks it. */
export function PageGuide({
  groups,
  words,
  title = 'What do these buttons and words mean?',
}: {
  groups?: GuideGroup[];
  words: StatusWords;
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  if (!groups?.length) return null;

  return (
    <section aria-label="Guide to this page" className="mb-6 rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50"
      >
        <span>{title}</span>
        <span className="shrink-0 text-xs font-medium text-slate-600 underline underline-offset-2">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="gap-x-10 border-t border-slate-200 px-4 pb-1 pt-4 lg:columns-2">
          {groups.map((group) => (
            <div key={group.title} className="mb-5">
              <h3 className="mb-2 break-after-avoid text-sm font-semibold text-slate-900">{group.title}</h3>
              <dl className="space-y-2.5">
                {group.items.map((item) => (
                  <Entry key={item.status ?? item.name} item={item} words={words} />
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function Entry({ item, words }: { item: GuideItem; words: StatusWords }) {
  return (
    <div className="break-inside-avoid gap-3 text-sm sm:flex">
      <dt className="mb-1 shrink-0 font-medium text-slate-900 sm:mb-0 sm:w-44">
        {item.status ? (
          <StatusPill status={item.status} words={words} />
        ) : item.button ? (
          <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-medium ${VARIANT_CLASSES[item.button]} pointer-events-none`}>
            {item.name}
          </span>
        ) : (
          item.name
        )}
      </dt>
      <dd className="min-w-0 text-slate-600">{item.status ? words[item.status]?.meaning : item.meaning}</dd>
    </div>
  );
}
