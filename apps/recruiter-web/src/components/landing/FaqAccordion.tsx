'use client';

import React, { useState } from 'react';
import { FAQ_ITEMS } from './landingData';

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-start justify-between gap-6 text-left cursor-pointer"
            >
              <span className="text-sm sm:text-base font-semibold text-[#0c1633]">
                {item.question}
              </span>
              <span className="shrink-0 font-mono text-base font-medium text-[#3e7aa7]">
                {isOpen ? '−' : '+'}
              </span>
            </button>

            {isOpen && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
