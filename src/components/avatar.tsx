"use client";
import { estimateFor, type PersonView } from "@/lib/diary";
import { useDiary } from "./diary-context";

/** A person as a glass, filled to their level. Full at 2 ‰. */
export function Avatar({ person, small }: { person: PersonView; small?: boolean }) {
  const { sessions, now } = useDiary();
  const { level } = estimateFor(person, sessions, now);
  const fill = { "--f": `${Math.min(100, level * 50)}%` } as React.CSSProperties;
  return <span className={small ? "who s" : "who"} style={fill} aria-hidden="true">{[...person.name][0]?.toUpperCase()}</span>;
}
