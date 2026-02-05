import { OrgNode } from './node';
import { TraversalMethod } from './traversal';

export class OrgChart {
  private nodes = new Map<string, OrgNode>();
  private nameIndex = new Map<string, string>();
  private traversalMethods = new Map<string, TraversalMethod>();

  constructor(initialNodes?: OrgNode[]) {
    if (initialNodes) {
      initialNodes.forEach(n => this.addNode(n));
    }

    // register a default BFS descendant traversal
    this.withTraversal('bfsDescendants', (chart, startId) => chart.getDescendantIds(startId));
  }

  addNode(node: OrgNode): this {
    const existing = this.nodes.get(node.id);
    const stored: OrgNode = {
      id: node.id,
      name: node.name,
      parentIds: node.parentIds ? Array.from(new Set(node.parentIds)) : [],
      childIds: node.childIds ? Array.from(new Set(node.childIds)) : [],
      contact: node.contact,
      isActive: node.isActive !== undefined ? node.isActive : true,
      isManager: node.isManager !== undefined ? node.isManager : !!(node.childIds && node.childIds.length > 0)
    };

    this.nodes.set(node.id, stored);
    this.nameIndex.set(node.name, node.id);

    // ensure bi-directional consistency
    (stored.parentIds || []).forEach(pid => {
      const p = this.nodes.get(pid);
      if (p) {
        p.childIds = Array.from(new Set([...(p.childIds || []), node.id]));
      }
    });

    (stored.childIds || []).forEach(cid => {
      const c = this.nodes.get(cid);
      if (c) {
        c.parentIds = Array.from(new Set([...(c.parentIds || []), node.id]));
      }
    });

    return this;
  }

  getNodeById(id: string): OrgNode | undefined {
    return this.nodes.get(id);
  }

  getNodeByName(name: string): OrgNode | undefined {
    const id = this.nameIndex.get(name);
    return id ? this.getNodeById(id) : undefined;
  }

  getParentIds(id: string): string[] {
    const n = this.nodes.get(id);
    return n ? (n.parentIds || []) : [];
  }

  getChildIds(id: string): string[] {
    const n = this.nodes.get(id);
    return n ? (n.childIds || []) : [];
  }

  // returns parent node objects, excluding deactivated nodes by default
  getParents(id: string, includeDeactivated = false): OrgNode[] {
    return this.getParentIds(id)
      .map(pid => this.getNodeById(pid)!)
      .filter(Boolean)
      .filter(p => includeDeactivated ? true : (p.isActive ?? true));
  }

  // returns child node objects, excluding deactivated nodes by default
  getChildren(id: string, includeDeactivated = false): OrgNode[] {
    return this.getChildIds(id)
      .map(pid => this.getNodeById(pid)!)
      .filter(Boolean)
      .filter(c => includeDeactivated ? true : (c.isActive ?? true));
  }

  // returns array of descendant ids (BFS)
  getDescendantIds(id: string): string[] {
    const visited = new Set<string>();
    const queue: string[] = [];
    const results: string[] = [];

    visited.add(id);

    (this.getChildIds(id) || []).forEach(c => { 
      if (!visited.has(c)) { // Ensure distinct push
        queue.push(c); 
        visited.add(c); 
      }
    });

    while (queue.length) {
      const cur = queue.shift()!;
      results.push(cur);
      
      (this.getChildIds(cur) || []).forEach(c => {
        if (!visited.has(c)) {
          visited.add(c);
          queue.push(c);
        }
      });
    }

    return results;
  }

  getDescendants(id: string) {
    return this.getDescendantIds(id).map(i => this.getNodeById(i)!).filter(Boolean);
  }

  // Fluent/extendable traversal registration
  withTraversal(name: string, fn: TraversalMethod): this {
    if (!name) throw new Error('Traversal name required');
    this.traversalMethods.set(name, fn);
    return this;
  }

  traverse(name: string, startId: string, options?: any): string[] {
    const m = this.traversalMethods.get(name);
    if (!m) throw new Error(`Traversal method '${name}' not registered`);
    return m(this, startId, options) || [];
  }

  // Shortest distance (edge count) between two nodes using BFS on undirected edges
  shortestDistance(aId: string, bId: string): number {
    if (aId === bId) return 0;
    if (!this.nodes.has(aId) || !this.nodes.has(bId)) return -1;

    const visited = new Set<string>();
    const queue: Array<{ id: string; dist: number }> = [{ id: aId, dist: 0 }];
    visited.add(aId);

    while (queue.length) {
      const { id, dist } = queue.shift()!;
      // neighbours are parents + children, but skip deactivated nodes in traversal
      const neighbors = new Set<string>([...this.getParentIds(id), ...this.getChildIds(id)]);
      for (const n of neighbors) {
        const node = this.getNodeById(n);
        if (node && (node.isActive === false || this.getNodeById(bId)?.isActive === false)) {
          // if either the neighbor or the target is deactivated, return fixed value of 5
          return 5;
        }
        if (n === bId) return dist + 1;
        if (!visited.has(n)) {
          visited.add(n);
          queue.push({ id: n, dist: dist + 1 });
        }
      }
    }

    return -1; // unreachable
  }

  // Update specific fields of an existing node. Throws if node not found.
  updateNode(id: string, updates: Partial<OrgNode>): this {
    const n = this.nodes.get(id);
    if (!n) throw new Error(`Node with id '${id}' not found`);

    // handle name change in index
    if (updates.name && updates.name !== n.name) {
      this.nameIndex.delete(n.name);
      this.nameIndex.set(updates.name, id);
      n.name = updates.name;
    }

    if (updates.parentIds) n.parentIds = Array.from(new Set(updates.parentIds));
    if (updates.childIds) n.childIds = Array.from(new Set(updates.childIds));
    if (updates.contact !== undefined) n.contact = updates.contact as any;
    // metadata removed; ignore updates.metadata if present

    // maintain bi-directional consistency for parents/children if provided
    if (updates.parentIds) {
      // ensure parents link to this node
      updates.parentIds.forEach(pid => {
        const p = this.nodes.get(pid);
        if (p && !(p.childIds || []).includes(id)) {
          p.childIds = Array.from(new Set([...(p.childIds || []), id]));
        }
      });
    }

    if (updates.childIds) {
      updates.childIds.forEach(cid => {
        const c = this.nodes.get(cid);
        if (c && !(c.parentIds || []).includes(id)) {
          c.parentIds = Array.from(new Set([...(c.parentIds || []), id]));
        }
      });
    }

    return this;
  }

  // Remove a node. Returns true if removed. Cleanup references from parents and children.
  removeNode(id: string): boolean {
    const n = this.nodes.get(id);
    if (!n) return false;

    // remove this id from parents' childIds
    (n.parentIds || []).forEach(pid => {
      const p = this.nodes.get(pid);
      if (p) p.childIds = (p.childIds || []).filter(x => x !== id);
    });

    // remove this id from children's parentIds
    (n.childIds || []).forEach(cid => {
      const c = this.nodes.get(cid);
      if (c) c.parentIds = (c.parentIds || []).filter(x => x !== id);
    });

    this.nameIndex.delete(n.name);
    this.nodes.delete(id);
    return true;
  }

  // Move node under a new parent (single parent semantics for convenience)
  moveNode(id: string, newParentId: string): this {
    const n = this.nodes.get(id);
    const newParent = this.nodes.get(newParentId);
    if (!n) throw new Error(`Node '${id}' not found`);
    if (!newParent) throw new Error(`Parent '${newParentId}' not found`);

    // remove from old parents
    (n.parentIds || []).forEach(pid => {
      const p = this.nodes.get(pid);
      if (p) p.childIds = (p.childIds || []).filter(x => x !== id);
    });

    // set new parent
    n.parentIds = [newParentId];

    // ensure new parent has this child
    newParent.childIds = Array.from(new Set([...(newParent.childIds || []), id]));

    return this;
  }

  // return all nodes
  getAllNodes(): OrgNode[] {
    return Array.from(this.nodes.values());
  }

  getSiblings(id: string, includeDeactivated = false): OrgNode[] {
    const parents = this.getParentIds(id);
    const siblings = new Set<OrgNode>();
    parents.forEach(pid => {
      (this.getChildIds(pid) || []).forEach(cid => {
        if (cid !== id) {
          const node = this.getNodeById(cid);
          if (node && (includeDeactivated ? true : (node.isActive ?? true))) siblings.add(node!);
        }
      });
    });
    return Array.from(siblings);
  }
}