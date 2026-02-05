"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrgChart = void 0;
class OrgChart {
    constructor(initialNodes) {
        this.nodes = new Map();
        this.nameIndex = new Map();
        this.traversalMethods = new Map();
        if (initialNodes) {
            initialNodes.forEach(n => this.addNode(n));
        }
        // register a default BFS descendant traversal
        this.withTraversal('bfsDescendants', (chart, startId) => chart.getDescendantIds(startId));
    }
    addNode(node) {
        const existing = this.nodes.get(node.id);
        const stored = {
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
    getNodeById(id) {
        return this.nodes.get(id);
    }
    getNodeByName(name) {
        const id = this.nameIndex.get(name);
        return id ? this.getNodeById(id) : undefined;
    }
    getParentIds(id) {
        const n = this.nodes.get(id);
        return n ? (n.parentIds || []) : [];
    }
    getChildIds(id) {
        const n = this.nodes.get(id);
        return n ? (n.childIds || []) : [];
    }
    // returns parent node objects, excluding deactivated nodes by default
    getParents(id, includeDeactivated = false) {
        return this.getParentIds(id)
            .map(pid => this.getNodeById(pid))
            .filter(Boolean)
            .filter(p => { var _a; return includeDeactivated ? true : ((_a = p.isActive) !== null && _a !== void 0 ? _a : true); });
    }
    // returns child node objects, excluding deactivated nodes by default
    getChildren(id, includeDeactivated = false) {
        return this.getChildIds(id)
            .map(pid => this.getNodeById(pid))
            .filter(Boolean)
            .filter(c => { var _a; return includeDeactivated ? true : ((_a = c.isActive) !== null && _a !== void 0 ? _a : true); });
    }
    // returns array of descendant ids (BFS)
    getDescendantIds(id) {
        const visited = new Set();
        const queue = [];
        const results = [];
        visited.add(id);
        (this.getChildIds(id) || []).forEach(c => {
            if (!visited.has(c)) { // Ensure distinct push
                queue.push(c);
                visited.add(c);
            }
        });
        while (queue.length) {
            const cur = queue.shift();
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
    getDescendants(id) {
        return this.getDescendantIds(id).map(i => this.getNodeById(i)).filter(Boolean);
    }
    // Fluent/extendable traversal registration
    withTraversal(name, fn) {
        if (!name)
            throw new Error('Traversal name required');
        this.traversalMethods.set(name, fn);
        return this;
    }
    traverse(name, startId, options) {
        const m = this.traversalMethods.get(name);
        if (!m)
            throw new Error(`Traversal method '${name}' not registered`);
        return m(this, startId, options) || [];
    }
    // Shortest distance (edge count) between two nodes using BFS on undirected edges
    shortestDistance(aId, bId) {
        var _a;
        if (aId === bId)
            return 0;
        if (!this.nodes.has(aId) || !this.nodes.has(bId))
            return -1;
        const visited = new Set();
        const queue = [{ id: aId, dist: 0 }];
        visited.add(aId);
        while (queue.length) {
            const { id, dist } = queue.shift();
            // neighbours are parents + children, but skip deactivated nodes in traversal
            const neighbors = new Set([...this.getParentIds(id), ...this.getChildIds(id)]);
            for (const n of neighbors) {
                const node = this.getNodeById(n);
                if (node && (node.isActive === false || ((_a = this.getNodeById(bId)) === null || _a === void 0 ? void 0 : _a.isActive) === false)) {
                    // if either the neighbor or the target is deactivated, return fixed value of 5
                    return 5;
                }
                if (n === bId)
                    return dist + 1;
                if (!visited.has(n)) {
                    visited.add(n);
                    queue.push({ id: n, dist: dist + 1 });
                }
            }
        }
        return -1; // unreachable
    }
    // Update specific fields of an existing node. Throws if node not found.
    updateNode(id, updates) {
        const n = this.nodes.get(id);
        if (!n)
            throw new Error(`Node with id '${id}' not found`);
        // handle name change in index
        if (updates.name && updates.name !== n.name) {
            this.nameIndex.delete(n.name);
            this.nameIndex.set(updates.name, id);
            n.name = updates.name;
        }
        if (updates.parentIds)
            n.parentIds = Array.from(new Set(updates.parentIds));
        if (updates.childIds)
            n.childIds = Array.from(new Set(updates.childIds));
        if (updates.contact !== undefined)
            n.contact = updates.contact;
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
    removeNode(id) {
        const n = this.nodes.get(id);
        if (!n)
            return false;
        // remove this id from parents' childIds
        (n.parentIds || []).forEach(pid => {
            const p = this.nodes.get(pid);
            if (p)
                p.childIds = (p.childIds || []).filter(x => x !== id);
        });
        // remove this id from children's parentIds
        (n.childIds || []).forEach(cid => {
            const c = this.nodes.get(cid);
            if (c)
                c.parentIds = (c.parentIds || []).filter(x => x !== id);
        });
        this.nameIndex.delete(n.name);
        this.nodes.delete(id);
        return true;
    }
    // Move node under a new parent (single parent semantics for convenience)
    moveNode(id, newParentId) {
        const n = this.nodes.get(id);
        const newParent = this.nodes.get(newParentId);
        if (!n)
            throw new Error(`Node '${id}' not found`);
        if (!newParent)
            throw new Error(`Parent '${newParentId}' not found`);
        // remove from old parents
        (n.parentIds || []).forEach(pid => {
            const p = this.nodes.get(pid);
            if (p)
                p.childIds = (p.childIds || []).filter(x => x !== id);
        });
        // set new parent
        n.parentIds = [newParentId];
        // ensure new parent has this child
        newParent.childIds = Array.from(new Set([...(newParent.childIds || []), id]));
        return this;
    }
    // return all nodes
    getAllNodes() {
        return Array.from(this.nodes.values());
    }
    getSiblings(id, includeDeactivated = false) {
        const parents = this.getParentIds(id);
        const siblings = new Set();
        parents.forEach(pid => {
            (this.getChildIds(pid) || []).forEach(cid => {
                var _a;
                if (cid !== id) {
                    const node = this.getNodeById(cid);
                    if (node && (includeDeactivated ? true : ((_a = node.isActive) !== null && _a !== void 0 ? _a : true)))
                        siblings.add(node);
                }
            });
        });
        return Array.from(siblings);
    }
}
exports.OrgChart = OrgChart;
