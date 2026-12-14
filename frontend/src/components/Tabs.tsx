import { useRef, type KeyboardEvent } from "react";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  ariaLabel = "Sections",
  className = "",
}: TabsProps) {
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function focusIndex(idx: number) {
    const enabled = items.map((t, i) => ({ t, i })).filter((x) => !x.t.disabled);
    if (!enabled.length) return;
    const clamped = ((idx % enabled.length) + enabled.length) % enabled.length;
    const target = enabled[clamped];
    btnRefs.current[target.i]?.focus();
    onChange(target.t.id);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, currentIdx: number) {
    const enabledIndexes = items
      .map((t, i) => (!t.disabled ? i : -1))
      .filter((i) => i !== -1);
    const pos = enabledIndexes.indexOf(currentIdx);
    if (pos === -1) return;

    if (e.key === "ArrowRight") {
      e.preventDefault();
      focusIndex(pos + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusIndex(pos - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusIndex(enabledIndexes.length - 1);
    }
  }

  return (
    <div className={`rd-tabs ${className}`} role="tablist" aria-label={ariaLabel}>
      {items.map((item, idx) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            className={`rd-tabs__btn ${selected ? "rd-tabs__btn--active" : ""}`}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
