"use client";

/**
 * MemberPicker — a searchable member combobox.
 *
 * Type to search the church directory (debounced, server-side), click a
 * result to select. Reports the chosen member (or `null` when cleared) via
 * `onSelect`; the host form stores the id.
 */

import * as React from "react";
import { Check, Loader2, Search, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useDebouncedValue } from "@/hooks";
import { membersService } from "@/services/members-service";
import { cn } from "@/lib/utils";
import type { Member } from "@/types/members";

/** The minimal member shape the picker needs to render a selection. */
type PickedMember = {
  id: string;
  firstName: string;
  lastName: string;
  profileImage?: string | null;
};

interface MemberPickerProps {
  onSelect: (member: Member | null) => void;
  /** Pre-selected member (e.g. an existing leader when editing). */
  defaultMember?: PickedMember | null;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}

export function MemberPicker({
  onSelect,
  defaultMember,
  error,
  disabled,
  placeholder = "Search members by name, email, or phone…",
}: MemberPickerProps) {
  const [query, setQuery] = React.useState(
    defaultMember ? `${defaultMember.firstName} ${defaultMember.lastName}` : "",
  );
  const [selected, setSelected] = React.useState<PickedMember | null>(
    defaultMember ?? null,
  );
  const [results, setResults] = React.useState<Member[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const debounced = useDebouncedValue(query, 300);
  const ref = React.useRef<HTMLDivElement>(null);

  // Close the dropdown on an outside click.
  React.useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  // Search whenever the debounced query changes (only while picking).
  React.useEffect(() => {
    if (selected) return;
    const term = debounced.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    membersService
      .list({ search: term, limit: 8 })
      .then((p) => {
        if (!cancelled) setResults(p.items);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debounced, selected]);

  function pick(member: Member) {
    setSelected(member);
    setQuery(`${member.firstName} ${member.lastName}`);
    setResults([]);
    setOpen(false);
    onSelect(member);
  }

  function clear() {
    setSelected(null);
    setQuery("");
    setResults([]);
    onSelect(null);
  }

  return (
    <div ref={ref} className="relative">
      <div
        className={cn(
          "flex h-9 items-center rounded-xl border bg-surface transition-colors focus-within:ring-2 focus-within:ring-ring/50",
          error
            ? "border-danger/60"
            : "border-border focus-within:border-primary/50",
        )}
      >
        {selected ? (
          <span className="pl-2.5">
            <Avatar
              name={`${selected.firstName} ${selected.lastName}`}
              src={selected.profileImage ?? undefined}
              size="xs"
            />
          </span>
        ) : (
          <Search className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <input
          type="text"
          value={query}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selected) {
              setSelected(null);
              onSelect(null);
            }
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="h-full flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {loading && (
          <Loader2 className="mr-2 h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
        )}
        {(selected || query) && !loading && (
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            aria-label="Clear member"
            className="mr-1.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1 text-xs font-medium text-danger">{error}</p>
      )}

      {open && !selected && (
        <div className="absolute z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-border bg-surface p-1 shadow-elevated cs-fade-up">
          {debounced.trim().length < 2 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">
              Type at least 2 characters to search.
            </p>
          ) : loading ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">
              Searching…
            </p>
          ) : results.length === 0 ? (
            <p className="px-3 py-4 text-center text-xs text-muted-foreground">
              No members found for &ldquo;{debounced.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="max-h-64 overflow-y-auto">
              {results.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => pick(m)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-surface-muted"
                  >
                    <Avatar
                      name={`${m.firstName} ${m.lastName}`}
                      src={m.profileImage ?? undefined}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {m.firstName} {m.lastName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {m.email || m.phone || m.department || "Member"}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {selected && (
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-success">
          <Check className="h-3 w-3" />
          {selected.firstName} {selected.lastName} selected
        </p>
      )}
    </div>
  );
}
