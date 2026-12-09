'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from './landingData';

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-slate-200/80 rounded-3xl border border-slate-200/85 bg-white px-6 sm:px-8">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="py-5">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="text-sm font-bold text-[#0c1633] sm:text-base">
                {item.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#3e7aa7] transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#1f357c]' : ''
                }`}
              />
            </button>

            {isOpen && (
              <p className="mt-3 pr-6 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
