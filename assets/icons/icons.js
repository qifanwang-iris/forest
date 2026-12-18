export const shapes = {
  logo: '<path fill="#ebaf79" d="M5 16C-2 4 10 1 15 8Q20 6 25 8C32 0 41 9 35 16Q46 37 20 36T5 16Z"/><path stroke="none" fill="#fff7d9" d="M6 29Q20 14 34 29Q20 40 6 29"/><path d="M14 20v2m12-2v2m-10 5q2 2 4 0 2 2 4 0M17 11l3 3"/><path stroke="#f68b79" stroke-width="4" d="M8 26h2m20 0h2"/>',
  audioBtn:
    '<path fill="#ffcb72" d="M4 14h7l10-8v28l-10-8H4Z"/><path d="M27 13q6 7 0 14m5-19q10 12 0 24"/>',
  mute: '<path fill="#ffcb72" d="M4 14h7l10-8v28l-10-8H4Z"/><path d="M27 16l9 9m0-9-9 9"/>',
  album:
    '<path fill="#a4d5ba" d="M2 8Q10 5 20 10Q30 5 38 8V34Q28 31 20 36Q10 31 2 34Z"/><path fill="#fff3ca" d="M6 4Q14 3 20 8Q26 3 34 4V29Q26 28 20 33Q14 28 6 29Z"/><path d="M20 8V33M25 13h5m-5 6h4"/><path fill="#ec94a1" stroke-width="1.7" d="M13 23Q3 13 13 15Q22 13 13 23Z"/>',
  config:
    '<path fill="#c2dfa9" d="M16 3h8l1 5 4 2 5-1 4 7-4 4 4 4-4 7-5-1-4 2-1 5h-8l-1-5-4-2-5 1-4-7 4-4-4-4 4-7 5 1 4-2Z"/><circle cx="20" cy="20" r="6" fill="white"/>',
  feed: '<g stroke="#3d3865" stroke-width="2.5"><circle cx="20" cy="23" r="14" fill="#7265c9"/><path fill="#58529c" d="M12 13l6 1 3-5 2 5 6-1-4 5 2 4-7-2-5 2 1-5z"/><path fill="#91ce68" d="M21 10Q23 0 36 4Q32 14 21 10Z"/><path stroke="#c3ceff" stroke-linecap="round" d="M11 24l2 4"/></g>',
  mood: '<path fill="#ff8994" d="M20 36C-13 15 9-4 20 11C31-4 53 15 20 36Z"/><path stroke="white" d="M9 16q0-4 4-4"/>',
  play: '<circle fill="#fff6d2" cx="20" cy="20" r="17"/><path fill="#ff8f88" d="M20 19Q13 7 5 13Q14-2 30 6Q21 7 20 19M20 19Q34 30 36 15Q40 34 21 37Q29 30 20 19"/><path fill="#7bcbe4" d="M20 19Q9 32 17 37Q5 34 3 21Q10 26 20 19"/><circle fill="#ffe080" cx="20" cy="19" r="4"/>',
  bath: '<path fill="white" d="M8 24Q0 12 13 14Q19 1 26 15Q37 11 32 24Z"/><path fill="#82d5ef" d="M4 21h32l-4 10q-1 4-12 4T8 31Z"/><rect x="2" y="18" width="36" height="6" rx="3" fill="#c6f6ff"/><circle cx="32" cy="6" r="3" fill="#b4edff"/>',
  clean:
    '<g fill="#97e0ff"><circle cx="15" cy="24" r="12"/><circle cx="29" cy="10" r="7"/><circle cx="33" cy="29" r="4"/></g><path stroke="white" d="M9 23q0-4 4-5"/>',
  hp: '<path fill="#ff897c" d="M13 4h14v9h9v14h-9v9H13v-9H4V13h9Z"/>',
  sleep:
    '<path fill="#ffda74" d="M21 3Q9 27 36 24C28 46 1 37 4 18Q6 5 21 3Z"/><path fill="#fff2ae" d="M30 4l2 5 6 2-6 2-2 5-2-5-5-2 5-2Z"/>',
  med: '<g transform="rotate(39 20 20)"><rect x="11" y="2" width="18" height="36" rx="9" fill="white"/><path fill="#ff8e90" d="M11 20V11a9 9 0 0 1 18 0v9z"/><path stroke="white" d="M16 10v4"/></g>',
  pet: '<g fill="#fff4dd"><ellipse cx="8" cy="16" rx="4.5" ry="6"/><ellipse cx="19" cy="10" rx="5" ry="6"/><ellipse cx="31" cy="15" rx="5" ry="6"/><path d="M9 26Q20 10 31 26Q38 39 20 35Q2 39 9 26Z"/></g><path stroke="none" fill="#ff919f" d="M20 32Q9 24 20 25Q31 24 20 32"/>',
};
export function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 40 40" stroke="#643e33" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" fill="none">' +
    shapes[k] +
    "</svg>"
  );
}
