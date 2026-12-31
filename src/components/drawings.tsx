import type { Vessel as VesselName } from "@/lib/drinks";

/** Pen strokes, four and a slash, a little uneven like a waiter's. */
export function Tally({ count, soft }: { count: number; soft: boolean }) {
  const strokes: string[] = [];
  let x = 4;
  for (let i = 0; i < count; i++) {
    const wobble = ((i * 7) % 5) - 2;
    if (i % 5 === 4) {
      strokes.push(`M${x - 40} ${23 + wobble}L${x - 1} ${5 - wobble}`);
      x += 8;
    } else {
      strokes.push(`M${x + wobble * 0.5} ${3 + wobble * 0.7}Q${x + 1.5} 14 ${x - wobble * 0.6} ${26 + wobble * 0.6}`);
      x += 9;
    }
  }
  return (
    <svg className={soft ? "tally dry" : "tally"} width={x} height="30" viewBox={`0 0 ${x} 30`} role="img" aria-label={String(count)}>
      {strokes.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

const SHAPES: Record<VesselName, { liquid: string; glass: string }> = {
  mug: { liquid: "M7 14H22V36H7Z", glass: "M5 5H24V38H5ZM24 12H29Q31 12 31 14V26Q31 28 29 28H24" },
  wine: { liquid: "M9 13H25Q25 23 17 23Q9 23 9 13Z", glass: "M9 4H25Q28 25 17 25Q6 25 9 4ZM17 25V38M10 38H24" },
  flute: { liquid: "M13 11H21L20 25Q17 28 14 25Z", glass: "M12 3H22L21 26Q17 30 13 26ZM17 29V39M11 39H23" },
  shot: { liquid: "M11 22H23L22 35H12Z", glass: "M8 14H26L24 38H10Z" },
  tall: { liquid: "M10 13H24L23 36H11Z", glass: "M8 4H26L24 38H10Z" },
  cup: { liquid: "M7 19H25L23 32Q22 34 20 34H12Q10 34 9 32Z", glass: "M5 14H27L25 33Q24 36 21 36H11Q8 36 7 33ZM27 18H30Q32 22 30 26H26" },
};

export function Vessel({ name, colour }: { name: VesselName; colour: string }) {
  return (
    <svg className="vessel" viewBox="0 0 34 42" aria-hidden="true">
      <path d={SHAPES[name].liquid} fill={colour} />
      <path className="g" d={SHAPES[name].glass} />
    </svg>
  );
}

const MARKS = [["23:00", 96], ["02:00", 196], ["05:00", 296], ["07:40", 384]] as const;
const GLASS = "M18 22H272L254 478H36Z";
const HANDLE = "M262 130H292Q314 130 314 156V318Q314 346 288 346H250";

/** The sign-in picture: one glass whose lacing marks are the hours of the night. */
export function Mug({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 332 500" role="img" aria-label={label}>
      <ellipse cx="150" cy="478" rx="130" ry="14" fill="#17131f" opacity=".16" />
      <path d={HANDLE} fill="none" stroke="#17131f" strokeWidth="30" />
      <path d={HANDLE} fill="none" stroke="#fff" strokeWidth="20" />
      <path d={GLASS} fill="#fff" />
      <path d="M33 388H258L254 466H37Z" fill="#ff9d00" />
      <path d="M200 388H258L254 466H196Z" fill="#e47f00" />
      <path d="M32 376Q60 366 90 377T150 376T210 377T259 374L258 396Q230 402 200 395T140 397T80 395T33 397Z" fill="#fff3d0" stroke="#17131f" strokeWidth="3" />
      {MARKS.slice(0, 3).map(([hour, y], i) => (
        <path key={hour} d={`M${22 + i * 4} ${y}q14 -7 28 0t28 0t26 1`} fill="none" stroke="#ffcb2e" strokeWidth={11 - i * 2} strokeLinecap="round" />
      ))}
      <path d={GLASS} fill="none" stroke="#17131f" strokeWidth="6" strokeLinejoin="round" />
      {MARKS.map(([hour, y], i) => (
        <text key={hour} x={244 - i * 3} y={y + (i === 3 ? 52 : 9)} textAnchor="end" style={{ fontFamily: "var(--big)" }} fontWeight="800" fontSize={i === 3 ? 46 : 32} fill="#17131f">
          {hour}
        </text>
      ))}
    </svg>
  );
}
