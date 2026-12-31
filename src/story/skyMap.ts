// Clockwise from the cleft. The last photo sits inside the outline.
export const nodes = [
  [50,22],[34,9],[16,11],[7,28],[9,47],[17,62],[27,75],[38,86],
  [50,97],[62,86],[73,75],[83,62],[91,47],[93,28],[84,11],[66,9],[50,50],
] as const;

export function together(now: number) {
  const seconds = Math.max(0, Math.floor((now-Date.parse('2026-03-01T00:00:00+05:30'))/1000));
  const time = [Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  const days = Math.floor(seconds/86400);
  return days+' day'+(days===1?'':'s')+'  ·  '+time.map(v=>String(v).padStart(2,'0')).join(':');
}
