"use client";
import { useDiary } from "@/components/diary-context";
import { LevelView } from "@/components/level-view";

/** The home page is about the person who signed in. */
export default function HomePage() {
  const { me } = useDiary();
  return <LevelView person={me} />;
}
