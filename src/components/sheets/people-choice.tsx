"use client";
import { Avatar } from "../avatar";
import { useDiary } from "../diary-context";

export function PeopleChoice({ label, chosen, onChange }: { label: string; chosen: number[]; onChange: (ids: number[]) => void }) {
  const { people } = useDiary();
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="pills">
        {people.map((person) => (
          <label key={person.id} className="pill">
            <input
              type="checkbox" checked={chosen.includes(person.id)}
              onChange={(event) => onChange(event.target.checked ? [...chosen, person.id] : chosen.filter((id) => id !== person.id))}
            />
            <Avatar person={person} small />
            {person.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
