import { Icon, habitIcon } from "@/components/glass/Icon";
import { availableStarters, type Starter } from "@/domain/starters";

export function StarterHabits({ existing, onAdd, limit, single = false }: { existing: string[]; onAdd: (s: Starter) => void; limit?: number; single?: boolean }) {
  const list = availableStarters(existing).slice(0, limit);
  return (
    <ul className={`grid gap-2 ${single ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
      {list.map((s) => (
        <li key={s.name}>
          <button onClick={() => onAdd(s)} aria-label={`Pakai ${s.name}, ${s.why}`} className="inset flex h-full w-full cursor-pointer items-center gap-3 p-2.5 text-left">
            <span className="icon-chip"><Icon name={habitIcon(s.name, s.kind)} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium leading-tight">{s.name}</span>
              <span className="muted block text-sm">{s.why}</span>
            </span>
            <Icon name="plus" size={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}
