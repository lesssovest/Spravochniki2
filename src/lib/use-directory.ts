import { useCallback, useEffect, useMemo, useState } from "react";
import { SEED } from "./directory-data";
import {
  CURRENT_USER,
  type DirNode,
  type DirectoryKey,
  type HistoryEntry,
  type HistoryGroup,
  type HistorySection,
} from "./directory-types";
import {
  ancestors,
  cloneTree,
  findNode,
  findParent,
  flatten,
  hasAnyActive,
  insertInside,
  insertRelative,
  isDescendant,
  removeNode,
  setActiveCascade,
} from "./tree-utils";

type Persisted = { nodes: DirNode[]; history: HistoryEntry[] };

const storageKey = (key: DirectoryKey) => `norm-directory-${key}`;

function seedHistory(key: DirectoryKey): HistoryEntry[] {
  const nodes = SEED[key];
  const groups: HistoryGroup[] = flatten(nodes).map(({ node }) => {
    const parent = findParent(nodes, node.id);
    return {
      title: node.name,
      rows: [
        { label: "Название", newValue: node.name, oldValue: "---" },
        { label: "Родительский элемент", newValue: parent?.name ?? "---", oldValue: "---" },
      ],
    };
  });
  return [
    {
      id: `seed-${key}`,
      timestamp: new Date(2026, 6, 24, 10, 12).toISOString(),
      user: "Норм",
      sections: [{ action: "Добавить", groups }],
    },
  ];
}

function load(key: DirectoryKey): Persisted {
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(storageKey(key));
      if (raw) return JSON.parse(raw) as Persisted;
    } catch {
      /* ignore */
    }
  }
  return { nodes: cloneTree(SEED[key]), history: seedHistory(key) };
}

type Snapshot = { name: string; active: boolean; parent: string | null; parentName: string };

function snapshot(nodes: DirNode[]): Map<string, Snapshot> {
  const map = new Map<string, Snapshot>();
  flatten(nodes).forEach(({ node, parentId }) => {
    const parent = parentId ? findNode(nodes, parentId) : null;
    map.set(node.id, {
      name: node.name,
      active: node.active,
      parent: parentId,
      parentName: parent?.name ?? "---",
    });
  });
  return map;
}

function buildHistory(baseline: DirNode[], current: DirNode[]): HistoryEntry[] {
  const before = snapshot(baseline);
  const after = snapshot(current);

  const added: HistoryGroup[] = [];
  const edited: HistoryGroup[] = [];
  const archived: HistoryGroup[] = [];
  const moved: HistoryGroup[] = [];

  after.forEach((now, id) => {
    const was = before.get(id);
    if (!was) {
      added.push({
        title: now.name,
        rows: [
          { label: "Название", newValue: now.name, oldValue: "---" },
          { label: "Родительский элемент", newValue: now.parentName, oldValue: "---" },
        ],
      });
      return;
    }
    if (was.name !== now.name) {
      edited.push({
        title: now.name,
        rows: [{ label: "Название", newValue: now.name, oldValue: was.name }],
      });
    }
    if (was.active !== now.active) {
      if (!now.active) {
        archived.push({
          title: now.name,
          rows: [{ label: "Статус", newValue: "Архивирован", oldValue: "Активен" }],
        });
      } else {
        edited.push({
          title: now.name,
          rows: [{ label: "Статус", newValue: "Активен", oldValue: "Архивирован" }],
        });
      }
    }
    if (was.parent !== now.parent) {
      moved.push({
        title: now.name,
        rows: [
          { label: "Название", newValue: now.name, oldValue: was.name },
          { label: "Родительский элемент", newValue: now.parentName, oldValue: was.parentName },
        ],
      });
    }
  });

  const ts = new Date().toISOString();
  const sections: HistorySection[] = [];
  const push = (action: HistorySection["action"], groups: HistoryGroup[]) => {
    if (!groups.length) return;
    sections.push({ action, groups });
  };
  push("Добавить", added);
  push("Редактировать", edited);
  push("Архивировать", archived);
  push("Изменить уровень", moved);
  if (!sections.length) return [];
  return [{ id: `save-${ts}`, timestamp: ts, user: CURRENT_USER, sections }];
}

let counter = 0;
const newId = () => `new-${Date.now()}-${counter++}`;

export function useDirectory(key: DirectoryKey) {
  const [nodes, setNodes] = useState<DirNode[]>(() => cloneTree(SEED[key]));
  const [baseline, setBaseline] = useState<DirNode[]>(() => cloneTree(SEED[key]));
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const data = load(key);
    setNodes(cloneTree(data.nodes));
    setBaseline(cloneTree(data.nodes));
    setHistory(data.history);
    setHydrated(true);
  }, [key]);

  const persist = useCallback(
    (next: DirNode[], nextHistory: HistoryEntry[]) => {
      try {
        window.localStorage.setItem(
          storageKey(key),
          JSON.stringify({ nodes: next, history: nextHistory } satisfies Persisted),
        );
      } catch {
        /* ignore */
      }
    },
    [key],
  );

  const changedIds = useMemo(() => {
    const before = snapshot(baseline);
    const after = snapshot(nodes);
    const ids = new Set<string>();
    after.forEach((now, id) => {
      const was = before.get(id);
      if (!was || was.name !== now.name || was.active !== now.active || was.parent !== now.parent) {
        ids.add(id);
      }
    });
    return ids;
  }, [baseline, nodes]);

  const newIds = useMemo(() => {
    const before = snapshot(baseline);
    const ids = new Set<string>();
    snapshot(nodes).forEach((_now, id) => {
      if (!before.has(id)) ids.add(id);
    });
    return ids;
  }, [baseline, nodes]);

  const isDirty = changedIds.size > 0 || snapshot(baseline).size !== snapshot(nodes).size;

  const addNode = useCallback((parentId: string | null, name: string) => {
    const node: DirNode = { id: newId(), name, active: true, children: [] };
    setNodes((prev) => (parentId ? insertInside(prev, parentId, node) : [...prev, node]));
    return node.id;
  }, []);

  const renameNode = useCallback((id: string, name: string) => {
    const walk = (list: DirNode[]): DirNode[] =>
      list.map((x) => (x.id === id ? { ...x, name } : { ...x, children: walk(x.children) }));
    setNodes((prev) => walk(prev));
  }, []);

  const dropNode = useCallback((id: string) => {
    setNodes((prev) => removeNode(prev, id).tree);
  }, []);

  const toggleActive = useCallback(
    (id: string): { ok: boolean; message?: string } => {
      const node = findNode(nodes, id);
      if (!node) return { ok: false };
      if (!node.active) {
        const inactiveAncestor = ancestors(nodes, id).find((a) => !a.active);
        if (inactiveAncestor) {
          return {
            ok: false,
            message:
              "Невозможно активировать процесс, находящийся в неактивном разделе. Переместите процесс, и после активируйте его",
          };
        }
      }
      setNodes((prev) => setActiveCascade(prev, id, !node.active));
      return { ok: true };
    },
    [nodes],
  );

  const moveNode = useCallback(
    (
      dragId: string,
      targetId: string,
      position: "before" | "after" | "inside",
    ): { ok: boolean; message?: string } => {
      if (dragId === targetId) return { ok: false };
      const dragged = findNode(nodes, dragId);
      const target = findNode(nodes, targetId);
      if (!dragged || !target) return { ok: false };
      if (isDescendant(dragged, targetId)) return { ok: false };

      const targetParent = position === "inside" ? target : findParent(nodes, targetId);
      if (dragged.active && targetParent && !targetParent.active) {
        return { ok: false, message: "Невозможно перенести активный элемент в деактивированный" };
      }

      setNodes((prev) => {
        const { tree, removed } = removeNode(prev, dragId);
        if (!removed) return prev;
        return position === "inside"
          ? insertInside(tree, targetId, removed)
          : insertRelative(tree, targetId, removed, position);
      });
      return { ok: true };
    },
    [nodes],
  );

  const save = useCallback((): { ok: boolean; message: string } => {
    if (!hasAnyActive(nodes)) {
      return {
        ok: false,
        message:
          "Невозможно создать пустой справочник. Создайте новый элемент или активируйте существующий",
      };
    }
    const entries = buildHistory(baseline, nodes);
    const nextHistory = [...entries, ...history];
    setHistory(nextHistory);
    setBaseline(cloneTree(nodes));
    persist(nodes, nextHistory);
    return { ok: true, message: "Изменения сохранены" };
  }, [baseline, history, nodes, persist]);

  return {
    nodes,
    history,
    changedIds,
    newIds,
    isDirty,
    hydrated,
    addNode,
    renameNode,
    dropNode,
    toggleActive,
    moveNode,
    save,
  };
}
