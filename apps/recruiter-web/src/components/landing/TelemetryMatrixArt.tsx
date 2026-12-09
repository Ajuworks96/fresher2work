import React from 'react';

type Tone = 0 | 1 | 2 | 3 | 4;

const MOSAIC: Tone[][] = [
  [0, 0, 1, 1, 0, 0, 0, 2, 0, 0, 0],
  [0, 1, 2, 3, 1, 0, 1, 3, 2, 0, 0],
  [0, 0, 2, 2, 0, 1, 0, 2, 1, 1, 0],
  [1, 1, 0, 4, 3, 2, 1, 0, 2, 0, 0],
  [0, 2, 3, 2, 1, 4, 2, 3, 1, 1, 0],
  [0, 1, 2, 4, 2, 3, 4, 2, 2, 0, 1],
  [0, 0, 1, 2, 3, 2, 1, 3, 1, 2, 0],
  [0, 0, 0, 1, 2, 1, 2, 0, 1, 0, 0],
];

const TONE_CLASSES: Record<Tone, string> = {
  0: 'bg-transparent',
  1: 'bg-[#4ad1c7]/25',
  2: 'bg-[#3e7aa7]/45',
  3: 'bg-[#4ad1c7]',
  4: 'bg-[#1f357c]',
};

const ANCHOR_LABELS: Record<string, { label: string; cls: string }> = {
  '3-3': { label: 'GIT', cls: 'bg-[#0c1633] text-[#4ad1c7]' },
  '4-5': { label: '98', cls: 'bg-[#4ad1c7] text-[#0c1633]' },
  '5-3': { label: 'GA4', cls: 'bg-[#1f357c] text-white' },
  '5-6': { label: '#1', cls: 'bg-[#3e7aa7] text-white' },
};

export default function TelemetryMatrixArt() {
  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[360px] items-center justify-center">
      <div className="relative flex flex-col gap-2 p-4">
        {MOSAIC.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-11 gap-2">
            {row.map((tone, cIdx) => {
              const anchor = ANCHOR_LABELS[`${rIdx}-${cIdx}`];
              if (anchor) {
                return (
                  <div
                    key={cIdx}
                    className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md text-[8px] font-extrabold shadow-sm ${anchor.cls}`}
                  >
                    {anchor.label}
                  </div>
                );
              }
              return (
                <div
                  key={cIdx}
                  className={`h-6 w-6 sm:h-7 sm:w-7 rounded-md ${TONE_CLASSES[tone]}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
