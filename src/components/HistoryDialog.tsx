import { useState } from "react";
import {
  ArrowLeft,
  Archive,
  ChevronUp,
  Clock,
  Link2,
  MoveVertical,
  Pencil,
  Plus,
  Check,
  X,
} from "lucide-react";
import type { HistoryAction, HistoryEntry, HistorySection } from "@/lib/directory-types";

const ICONS: Record<HistoryAction, typeof Plus> = {
  Добавить: Plus,
  Редактировать: Pencil,
  Архивировать: Archive,
  "Изменить уровень": MoveVertical,
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const p = (v: number) => String(v).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} • ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function sectionsOf(entry: HistoryEntry): HistorySection[] {
  if (entry.sections?.length) return entry.sections;
  if (entry.action && entry.groups) return [{ action: entry.action, groups: entry.groups }];
  return [];
}

function EntryCard({ entry }: { entry: HistoryEntry }) {
  const [open, setOpen] = useState(true);
  const sections = sectionsOf(entry);
  const Icon = ICONS[sections[0]?.action ?? "Редактировать"] ?? Link2;

  return (
    <li className="relative pl-14 pb-8 last:pb-0">
      <span className="absolute left-0 top-0 flex size-8 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="size-4" />
      </span>
      <span className="absolute left-4 top-9 bottom-0 w-px bg-border" aria-hidden />

      <p className="text-sm text-muted-foreground">{formatDate(entry.timestamp)}</p>
      <p className="mt-1 text-[15px] text-foreground">
        <span className="font-semibold">{entry.user}</span> выполнил(а){" "}
        {sections.length > 1 ? "действия" : "действие"}{" "}
        <span className="font-semibold">{sections.map((s) => s.action).join(", ")}</span>
      </p>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-2 flex items-center gap-1.5 text-sm font-medium text-info"
      >
        <Clock className="size-4" />
        Внесённые изменения
        <ChevronUp className={`size-4 transition-transform ${open ? "" : "rotate-180"}`} />
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-4">
          {sections.map((section, si) => (
            <div key={si} className="flex flex-col gap-3">
              {sections.length > 1 && (
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {section.action}
                </p>
              )}
              {section.groups.map((group, gi) => (
                <div key={gi} className="rounded-2xl bg-muted px-5 py-4">
                  <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                    <p className="font-semibold text-foreground">{group.title}</p>
                    <span className="shrink-0 rounded-md bg-info-soft px-2 py-1 text-xs text-info">
                      {section.action}
                    </span>
                  </div>
                  <dl className="mt-3 flex flex-col gap-2">
                    {group.rows.map((row, ri) => (
                      <div
                        key={ri}
                        className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-3 sm:items-center"
                      >
                        <dt className="text-muted-foreground">{row.label}</dt>
                        <dd className="flex items-center gap-1.5 text-foreground">
                          <Check className="size-4 shrink-0 text-info" />
                          <span className="truncate" title={row.newValue}>
                            {row.newValue}
                          </span>
                        </dd>
                        <dd className="flex items-center gap-1.5 text-muted-foreground">
                          <X className="size-4 shrink-0" />
                          <span className="truncate" title={row.oldValue}>
                            {row.oldValue}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

export function HistoryDialog({
  open,
  onClose,
  entries,
}: {
  open: boolean;
  onClose: () => void;
  entries: HistoryEntry[];
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-foreground/30 p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="История изменений"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-3xl bg-card p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-secondary"
          >
            <ArrowLeft className="size-5" />
          </button>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">История изменений</h2>
        </div>

        <ul className="mt-8">
          {entries.length === 0 && (
            <li className="text-sm text-muted-foreground">История пока пуста.</li>
          )}
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </ul>
      </div>
    </div>
  );
}
