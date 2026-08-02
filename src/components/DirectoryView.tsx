import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AppSidebar } from "./AppSidebar";
import { HistoryDialog } from "./HistoryDialog";
import { DIRECTORIES, type DirNode, type DirectoryKey } from "@/lib/directory-types";
import { useDirectory } from "@/lib/use-directory";
import { collectIds, countNodes, maxDepth } from "@/lib/tree-utils";

type DropPos = "before" | "after" | "inside";

export function DirectoryView({ dirKey }: { dirKey: DirectoryKey }) {
  const config = DIRECTORIES[dirKey];
  const dir = useDirectory(dirKey);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [hideInactive, setHideInactive] = useState(false);
  const [search, setSearch] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [creatingUnder, setCreatingUnder] = useState<string | null | undefined>(undefined);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ id: string; pos: DropPos } | null>(null);

  const total = countNodes(dir.nodes);
  const depth = maxDepth(dir.nodes);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    const set = new Set<string>();
    const walk = (list: DirNode[], chain: string[]): void => {
      list.forEach((n) => {
        const hit = n.name.toLowerCase().includes(q);
        if (hit) {
          set.add(n.id);
          chain.forEach((id) => set.add(id));
        }
        walk(n.children, [...chain, n.id]);
      });
    };
    walk(dir.nodes, []);
    return set;
  }, [dir.nodes, search]);

  const startCreate = (parentId: string | null) => {
    setCreatingUnder(parentId);
    setDraft("");
    if (parentId) setCollapsed((prev) => new Set([...prev].filter((x) => x !== parentId)));
  };

  const commitCreate = () => {
    const name = draft.trim();
    if (!name) {
      setCreatingUnder(undefined);
      return;
    }
    dir.addNode(creatingUnder ?? null, name);
    setCreatingUnder(undefined);
    setDraft("");
  };

  const commitRename = () => {
    if (editingId && draft.trim()) dir.renameNode(editingId, draft.trim());
    setEditingId(null);
  };

  const handleToggleActive = (id: string) => {
    const res = dir.toggleActive(id);
    if (!res.ok && res.message) toast.error(res.message);
  };

  const handleSave = () => {
    const res = dir.save();
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || !dropTarget) return;
    const res = dir.moveNode(dragId, targetId, dropTarget.pos);
    if (!res.ok && res.message) toast.error(res.message);
    setDragId(null);
    setDropTarget(null);
  };

  const renderNodes = (list: DirNode[], level: number) => (
    <ul className="flex flex-col">
      {list.map((node) => {
        if (hideInactive && !node.active) return null;
        if (matches && !matches.has(node.id)) return null;
        const isCollapsed = collapsed.has(node.id) && !matches;
        const isNew = dir.newIds.has(node.id);
        const isDropTarget = dropTarget?.id === node.id;

        return (
          <li key={node.id}>
            <div
              draggable={config.tree}
              onDragStart={() => setDragId(node.id)}
              onDragEnd={() => {
                setDragId(null);
                setDropTarget(null);
              }}
              onDragOver={(e) => {
                if (!config.tree || !dragId || dragId === node.id) return;
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientY - rect.top) / rect.height;
                const pos: DropPos = ratio < 0.28 ? "before" : ratio > 0.72 ? "after" : "inside";
                setDropTarget({ id: node.id, pos });
              }}
              onDragLeave={() => setDropTarget((p) => (p?.id === node.id ? null : p))}
              onDrop={(e) => {
                e.preventDefault();
                handleDrop(node.id);
              }}
              className={[
                "group relative flex items-center gap-1 rounded-lg py-1.5 pr-2 transition-colors hover:bg-accent/50",
                isDropTarget && dropTarget?.pos === "inside" ? "bg-accent" : "",
                isDropTarget && dropTarget?.pos === "before" ? "shadow-[inset_0_2px_0_0_var(--primary)]" : "",
                isDropTarget && dropTarget?.pos === "after" ? "shadow-[inset_0_-2px_0_0_var(--primary)]" : "",
              ].join(" ")}
              style={{ paddingLeft: 4 + level * 20 }}
            >
              {config.tree && (
                <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground/40 opacity-0 group-hover:opacity-100" />
              )}
              {config.tree && (
                <button
                  type="button"
                  aria-label="Свернуть/развернуть"
                  onClick={() =>
                    setCollapsed((prev) => {
                      const next = new Set(prev);
                      next.has(node.id) ? next.delete(node.id) : next.add(node.id);
                      return next;
                    })
                  }
                  className={`flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground ${
                    node.children.length ? "" : "invisible"
                  }`}
                >
                  <ChevronDown className={`size-4 transition-transform ${isCollapsed ? "-rotate-90" : ""}`} />
                </button>
              )}

              {editingId === node.id ? (
                <div className="flex flex-1 items-center gap-2">
                  <input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename();
                      if (e.key === "Escape") setEditingId(null);
                    }}
                    className="h-9 flex-1 rounded-lg border border-primary bg-card px-3 text-sm outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Сохранить название"
                    onClick={commitRename}
                    className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
                  >
                    <Check className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Отменить"
                    onClick={() => setEditingId(null)}
                    className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    title={node.name}
                    onDoubleClick={() => {
                      setEditingId(node.id);
                      setDraft(node.name);
                    }}
                    className={`flex-1 truncate text-left text-sm ${
                      node.active ? "text-foreground" : "text-muted-foreground line-through"
                    }`}
                  >
                    {node.name}
                  </button>

                  <div className="flex shrink-0 items-center gap-2">
                    {dir.changedIds.has(node.id) && !dir.newIds.has(node.id) && (
                      <span className="rounded-md bg-info-soft px-2 py-0.5 text-xs text-info">
                        Изменено
                      </span>
                    )}
                    {!node.active && (
                      <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        Неактивен
                      </span>
                    )}
                  </div>


                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                    <button
                      type="button"
                      title="Редактировать название"
                      aria-label="Редактировать название"
                      onClick={() => {
                        setEditingId(node.id);
                        setDraft(node.name);
                      }}
                      className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    {config.tree && (
                      <button
                        type="button"
                        title={node.active ? "Добавить дочерний" : "Недоступно для неактивного элемента"}
                        aria-label="Добавить дочерний"
                        onClick={() =>
                          node.active
                            ? startCreate(node.id)
                            : toast.error(
                                "Невозможно создать подчинённый элемент у деактивированного элемента",
                              )
                        }
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    )}
                    {isNew ? (
                      <button
                        type="button"
                        title="Удалить"
                        aria-label="Удалить"
                        onClick={() => dir.dropNode(node.id)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        title={node.active ? "Деактивировать" : "Активировать"}
                        aria-label={node.active ? "Деактивировать" : "Активировать"}
                        onClick={() => handleToggleActive(node.id)}
                        className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        {node.active ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {creatingUnder === node.id && (
              <InlineCreate
                level={level + 1}
                placeholder={config.namePlaceholder}
                value={draft}
                onChange={setDraft}
                onCommit={commitCreate}
                onCancel={() => setCreatingUnder(undefined)}
              />
            )}

            {!isCollapsed && node.children.length > 0 && (
              <div className="relative">
                <span
                  className="absolute top-0 bottom-0 w-px bg-border"
                  style={{ left: 12 + level * 20 }}
                  aria-hidden
                />
                {renderNodes(node.children, level + 1)}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Назад к справочникам
        </Link>

        <h1 className="mt-5 text-3xl font-bold tracking-tight">{config.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{config.subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => startCreate(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus className="size-4" />
            {config.addRootLabel}
          </button>

          {config.tree && (
            <div className="flex items-center overflow-hidden rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setCollapsed(new Set())}
                className="px-4 py-2.5 text-sm transition-colors hover:bg-accent/50"
              >
                Развернуть всё
              </button>
              <span className="h-6 w-px bg-border" />
              <button
                type="button"
                onClick={() => setCollapsed(new Set(collectIds(dir.nodes)))}
                className="px-4 py-2.5 text-sm transition-colors hover:bg-accent/50"
              >
                Свернуть всё
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setHideInactive((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm transition-colors ${
              hideInactive ? "bg-accent text-accent-foreground" : "bg-card hover:bg-accent/50"
            }`}
          >
            {hideInactive ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            {hideInactive ? "Показать неактивные" : "Скрыть неактивные"}
          </button>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={config.searchPlaceholder}
            className="h-11 w-full max-w-xs rounded-xl border border-input bg-card px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-ring"
          />

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm transition-colors hover:bg-accent/50"
          >
            <History className="size-4" />
            История изменений
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!dir.isDirty}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              dir.isDirty
                ? "bg-primary text-primary-foreground hover:opacity-90"
                : "cursor-not-allowed bg-muted text-muted-foreground"
            }`}
          >
            <Check className="size-4" />
            Сохранить изменения
            {dir.isDirty && <span className="size-1.5 rounded-full bg-primary-foreground" />}
          </button>
        </div>

        <div className="mt-6 rounded-2xl border border-border bg-card p-3 shadow-sm">
          {renderNodes(dir.nodes, 0)}
          {creatingUnder === null && (
            <InlineCreate
              level={0}
              placeholder={config.namePlaceholder}
              value={draft}
              onChange={setDraft}
              onCommit={commitCreate}
              onCancel={() => setCreatingUnder(undefined)}
            />
          )}
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Всего: {total} {config.unitMany}.{" "}
          {config.tree
            ? `Максимальная глубина: ${depth} уровней. Перетащите элемент, чтобы изменить порядок или уровень вложенности.`
            : "Линейный список — без вложенности."}
        </p>
      </main>

      <HistoryDialog open={historyOpen} onClose={() => setHistoryOpen(false)} entries={dir.history} />
    </div>
  );
}

function InlineCreate({
  level,
  placeholder,
  value,
  onChange,
  onCommit,
  onCancel,
}: {
  level: number;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center gap-2 py-1.5 pr-2" style={{ paddingLeft: 4 + level * 20 }}>
      <input
        autoFocus
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onCommit();
          if (e.key === "Escape") onCancel();
        }}
        className="h-10 flex-1 rounded-lg border border-primary bg-card px-3 text-sm outline-none"
      />
      <button
        type="button"
        aria-label="Добавить"
        onClick={onCommit}
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
      >
        <Check className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Отменить"
        onClick={onCancel}
        className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
