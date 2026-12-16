"use client";

import { useId, useRef, useState } from "react";
import { Plus, X } from "lucide-react";

type TagInputProps = {
  id: string;
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
  placeholder?: string;
  /** Singular noun used in feedback text, e.g. "label" → "Add custom label". */
  noun?: string;
};

const norm = (s: string) => s.trim().toLowerCase();

export function TagInput({ id, value, onChange, suggestions, placeholder, noun = "tag" }: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const query = inputValue.trim();
  const selected = new Set(value.map(norm));
  const filtered = suggestions.filter(s => !selected.has(norm(s)) && norm(s).includes(norm(query)));
  const exactMatch = suggestions.some(s => norm(s) === norm(query));
  const alreadyAdded = query !== "" && selected.has(norm(query));
  const showCustom = query !== "" && !exactMatch && !alreadyAdded;

  // Options in display order: custom entry first (when typing something new), then suggestions.
  const options: { label: string; custom: boolean }[] = [
    ...(showCustom ? [{ label: query, custom: true }] : []),
    ...filtered.map(label => ({ label, custom: false })),
  ];
  const activeIndex = Math.min(active, Math.max(options.length - 1, 0));

  const add = (raw: string) => {
    const t = raw.trim();
    if (t && !selected.has(norm(t))) {
      // Prefer the canonical casing from suggestions ("TypeScript", not "typescript").
      const canonical = suggestions.find(s => norm(s) === norm(t)) ?? t;
      onChange([...value, canonical]);
    }
    setInputValue("");
    setActive(0);
  };

  const remove = (tag: string) => onChange(value.filter(t => t !== tag));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return; // let IMEs finish composing before Enter adds
    if (e.key === "Enter" || e.key === ",") {
      if (!query && e.key === "Enter") return; // empty Enter submits the filter form
      e.preventDefault();
      const pick = open && options[activeIndex] ? options[activeIndex].label : query;
      add(pick);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive(i => Math.min(i + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(i => Math.max(i - 1, 0));
    } else if (e.key === "Backspace" && !inputValue && value.length) {
      remove(value[value.length - 1]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const menuOpen = open && options.length > 0;

  return (
    <div className="gt-tags">
      <div className="gt-tags-row" onClick={() => inputRef.current?.focus()}>
        {value.map(tag => (
          <span key={tag} className="gt-tag">
            <span>{tag}</span>
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={e => { e.stopPropagation(); remove(tag); }}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={menuOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={inputValue}
          onChange={e => { setInputValue(e.target.value); setOpen(true); setActive(0); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : ""}
        />
      </div>

      {menuOpen && (
        <div className="gt-tags-menu" id={listId} role="listbox">
          {options.map((opt, i) => (
            <button
              key={`${opt.custom ? "custom" : "s"}-${opt.label}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={i === activeIndex}
              data-active={i === activeIndex}
              className={`gt-tags-option${opt.custom ? " gt-tags-option--custom" : ""}`}
              // mousedown + preventDefault keeps focus in the input, so the menu cannot close
              // (and swallow the click) before the selection registers — see issue #14.
              onMouseDown={e => { e.preventDefault(); add(opt.label); }}
              onMouseEnter={() => setActive(i)}
            >
              {opt.custom ? <><Plus size={13} /> Add custom {noun} “{opt.label}”</> : opt.label}
            </button>
          ))}
        </div>
      )}

      {open && alreadyAdded && (
        <p className="gt-tags-hint" role="status">“{query}” is already selected.</p>
      )}
      {open && showCustom && filtered.length === 0 && (
        <p className="gt-tags-hint" role="status">
          No common {noun} matches. Press Enter to filter by “{query}” exactly as typed.
        </p>
      )}
    </div>
  );
}
