"use client";
import { notFound, useParams } from "next/navigation";
import { useDiary } from "@/components/diary-context";
import { LevelView } from "@/components/level-view";

/** A friend's page. The diary holds only your own people, so anyone else's id is simply not found. */
export default function PersonPage() {
  const { id } = useParams<{ id: string }>();
  const { people } = useDiary();
  const person = people.find((one) => String(one.id) === id);
  if (!person) notFound();
  return <LevelView key={person.id} person={person} />;
}
