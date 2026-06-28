"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Item = { label: string; sub: string; href: string; external?: boolean };
type Group = { type: string; items: Item[] };

export default function GlobalSearch() {
  const [q, setQ] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // keyboard: "/" or Cmd/Ctrl-K to focus
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // click outside closes
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // debounced fetch
  useEffect(() => {
    if (q.trim().length < 2) {
      setGroups([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setGroups(data.groups ?? []);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  function go(item: Item) {
    setOpen(false);
    setQ("");
    if (item.external) window.open(item.href, "_blank", "noopener");
    else router.push(item.href);
  }

  return (
    <div ref={boxRef} className="relative">
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => q.trim().length >= 2 && setOpen(true)}
        placeholder="Search  /  ⌘K"
        aria-label="Search the hub"
        className="mono w-44 rounded-sm border border-rule bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-muted focus:w-60 focus:border-accent focus:outline-none sm:w-52"
      />
      {open && (groups.length > 0 || loading) && (
        <div className="absolute right-0 z-50 mt-2 max-h-[70vh] w-80 overflow-auto border border-rule bg-surface shadow-lg">
          {loading && groups.length === 0 ? (
            <div className="mono p-4 text-xs text-muted">Searching…</div>
          ) : (
            groups.map((g) => (
              <div key={g.type} className="border-b border-rule-soft last:border-b-0">
                <div className="mono bg-paper-2 px-3 py-1.5 text-[10px] uppercase tracking-wider text-muted">
                  {g.type}
                </div>
                {g.items.map((it, i) => (
                  <button
                    key={i}
                    onClick={() => go(it)}
                    className="block w-full px-3 py-2 text-left hover:bg-indigo-soft"
                  >
                    <div className="text-[13px] font-medium text-ink">
                      {it.label}
                      {it.external && <span className="mono ml-1 text-[10px] text-muted">↗</span>}
                    </div>
                    <div className="mono text-[10px] text-muted">{it.sub}</div>
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
