import type { DirNode } from "./directory-types";

export type FlatNode = {
  node: DirNode;
  depth: number;
  parentId: string | null;
  index: number;
};

export const cloneTree = (nodes: DirNode[]): DirNode[] =>
  nodes.map((x) => ({ ...x, children: cloneTree(x.children) }));

export function flatten(nodes: DirNode[], depth = 0, parentId: string | null = null): FlatNode[] {
  const out: FlatNode[] = [];
  nodes.forEach((node, index) => {
    out.push({ node, depth, parentId, index });
    out.push(...flatten(node.children, depth + 1, node.id));
  });
  return out;
}

export const countNodes = (nodes: DirNode[]): number =>
  nodes.reduce((acc, x) => acc + 1 + countNodes(x.children), 0);

export const maxDepth = (nodes: DirNode[]): number =>
  nodes.reduce((acc, x) => Math.max(acc, 1 + maxDepth(x.children)), 0);

export function findNode(nodes: DirNode[], id: string): DirNode | null {
  for (const x of nodes) {
    if (x.id === id) return x;
    const found = findNode(x.children, id);
    if (found) return found;
  }
  return null;
}

export function findParent(nodes: DirNode[], id: string): DirNode | null {
  for (const x of nodes) {
    if (x.children.some((c) => c.id === id)) return x;
    const found = findParent(x.children, id);
    if (found) return found;
  }
  return null;
}

export function ancestors(nodes: DirNode[], id: string): DirNode[] {
  const out: DirNode[] = [];
  let parent = findParent(nodes, id);
  while (parent) {
    out.push(parent);
    parent = findParent(nodes, parent.id);
  }
  return out;
}

export function isDescendant(root: DirNode, id: string): boolean {
  return root.children.some((c) => c.id === id || isDescendant(c, id));
}

export function mapTree(nodes: DirNode[], fn: (n: DirNode) => DirNode): DirNode[] {
  return nodes.map((x) => fn({ ...x, children: mapTree(x.children, fn) }));
}

export function removeNode(nodes: DirNode[], id: string): { tree: DirNode[]; removed: DirNode | null } {
  let removed: DirNode | null = null;
  const walk = (list: DirNode[]): DirNode[] =>
    list.flatMap((x) => {
      if (x.id === id) {
        removed = x;
        return [];
      }
      return [{ ...x, children: walk(x.children) }];
    });
  const tree = walk(nodes);
  return { tree, removed };
}

export function insertInside(nodes: DirNode[], parentId: string, node: DirNode): DirNode[] {
  return nodes.map((x) =>
    x.id === parentId
      ? { ...x, children: [...x.children, node] }
      : { ...x, children: insertInside(x.children, parentId, node) },
  );
}

export function insertRelative(
  nodes: DirNode[],
  targetId: string,
  node: DirNode,
  position: "before" | "after",
): DirNode[] {
  const walk = (list: DirNode[]): DirNode[] => {
    const out: DirNode[] = [];
    for (const x of list) {
      if (x.id === targetId) {
        if (position === "before") out.push(node, { ...x, children: walk(x.children) });
        else out.push({ ...x, children: walk(x.children) }, node);
      } else {
        out.push({ ...x, children: walk(x.children) });
      }
    }
    return out;
  };
  return walk(nodes);
}

export function setActiveCascade(nodes: DirNode[], id: string, active: boolean): DirNode[] {
  const walk = (list: DirNode[], force: boolean): DirNode[] =>
    list.map((x) => {
      if (x.id === id || force) {
        return { ...x, active, children: walk(x.children, active === false) };
      }
      return { ...x, children: walk(x.children, false) };
    });
  return walk(nodes, false);
}

export function hasAnyActive(nodes: DirNode[]): boolean {
  return nodes.some((x) => x.active || hasAnyActive(x.children));
}

export function collectIds(nodes: DirNode[]): string[] {
  return nodes.flatMap((x) => [x.id, ...collectIds(x.children)]);
}
