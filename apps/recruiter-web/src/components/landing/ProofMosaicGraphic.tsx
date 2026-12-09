import React from 'react';

type CellTone = 0 | 1 | 2 | 3 | 4;

// Minimal isometric-style pixel mosaic reminiscent of developer commit tiles,
// rendered strictly in Fresher2Work navy / ocean / mint-teal shades.
const GRID: CellTone[][] = [
  [0, 0, 1, 1, 0, 0, 0, 2, 0, 0, 0],
  [0, 1, 2, 3, 1, 0, 1, 3, 2, 0, 0],
  [0, 0, 2, 2, 0, 1, 0, 2, 1, 1, 0],
  [1, 1, 0, 4, 3, 2, 1, 0, 2, 0, 0],
  [0, 2, 3, 2, 1, 4, 2, 3, 1, 1, 0],
  [0, 1, 2, 4, 2, 3, 4, 2, 2, 0, 1],
  [0, 0, 1, 2, 3, 2, 1, 3, 1, 2, 0],
  [0, 0, 0, 1, 2, 1, 2, 0, 1, 0, 0],
];

const TONE_CLASS: Record<CellTone, string> = {
  0: 'bg-transparent',
  1: 'bg-[#4ad1c7]/20',
  2: 'bg-[#3e7aa7]/45',
  3: 'bg-[#4ad1c7]',
  4: 'bg-[#1f357c]',
};

export default function ProofMosaicGraphic() {
  return (
    <div className="relative mx-auto w-full max-w-[360px] aspect-square flex items-center justify-center">
      {/* Soft radial glow behind mosaic */}
      <div className="absolute inset-8 rounded-full bg-gradient-to-br from-[#4ad1c7]/20 via-[#3e7aa7]/10 to-transparent blur-2xl" />

      <div className="relative flex flex-col gap-2 p-4">
        {GRID.map((row, rIdx) => (
          <div key={rIdx} className="grid grid-cols-11 gap-2">
            {row.map((tone, cIdx) => {
              // Embed 4 crisp verified signal tiles inside symmetric mosaic anchors
              if (rIdx === 3 && cIdx === 3) {
                return (
                  <div
                    key={cIdx}
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-md bg-[#0c1633] text-[#4ad1c7] text-[8px] font-extrabold flex items-center justify-center shadow-sm"
                  >
                    GIT
                  </div>
                );
              }
              if (rIdx === 4 && cIdx === 5) {
                return (
                  <div
                    key={cIdx}
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-md bg-[#4ad1c7] text-[#0c1633] text-[8px] font-extrabold flex items-center justify-center shadow-sm"
                  >
                    98
                  </div>
                );
              }
              if (rIdx === 5 && cIdx === 3) {
                return (
                  <div
                    key={cIdx}
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-md bg-[#1f357c] text-white text-[8px] font-extrabold flex items-center justify-center shadow-sm"
                  >
                    GA4
                  </div>
                );
              }
              if (rIdx === 5 && cIdx === 6) {
                return (
                  <div
                    key={cIdx}
                    className="h-6 w-6 sm:h-7 sm:w-7 rounded-md bg-[#3e7aa7] text-white text-[8px] font-extrabold flex items-center justify-center shadow-sm"
                  >
                    #1
                  </div>
                );
              }
              return (
                <div
                  key={cIdx}
                  className={`h-6 w-6 sm:h-7 sm:w-7 rounded-md transition-transform duration-300 ${TONE_CLASS[tone]}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
