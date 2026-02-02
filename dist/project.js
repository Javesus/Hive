"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Project = void 0;
class Project {
    constructor(opts) {
        var _a, _b, _c, _d;
        this.project_id = opts.project_id;
        this.metadata = (_a = opts.metadata) !== null && _a !== void 0 ? _a : {};
        this.body_text = (_b = opts.body_text) !== null && _b !== void 0 ? _b : '';
        this.embedding = (_c = opts.embedding) !== null && _c !== void 0 ? _c : null;
        this.related_node_id = (_d = opts.related_node_id) !== null && _d !== void 0 ? _d : null;
    }
    // Parallel search across all org nodes to find the nearest node by org distance
    async find_nearest_org_node(orgChart) {
        if (!this.related_node_id)
            return null;
        if (!orgChart)
            return null;
        const all = orgChart.getAllNodes();
        if (!all || all.length === 0)
            return null;
        // Run distance calculations in parallel (wrap synchronous calls in Promises)
        const promises = all.map(n => Promise.resolve().then(() => {
            const d = orgChart.shortestDistance(this.related_node_id, n.id);
            return { node: n, distance: d };
        }));
        const results = await Promise.all(promises);
        // filter unreachable distances (-1)
        const reachable = results.filter(r => r.distance >= 0);
        if (reachable.length === 0)
            return null;
        // exclude the same node if possible (prefer nearest other node)
        const filtered = reachable.filter(r => r.node.id !== this.related_node_id);
        const candidates = filtered.length > 0 ? filtered : reachable;
        // pick minimum distance
        let best = candidates[0];
        for (const c of candidates) {
            if (c.distance < best.distance)
                best = c;
        }
        // If the best is the related node itself and there are other nodes present but all unreachable,
        // treat as null (disconnected graph), but if only self exists (single-node graph) return self.
        if (best.node.id === this.related_node_id) {
            // determine if any other node exists
            const othersExist = results.some(r => r.node.id !== this.related_node_id);
            if (!othersExist)
                return best; // only self exists
            const othersReachable = reachable.some(r => r.node.id !== this.related_node_id);
            if (!othersReachable)
                return null;
        }
        return best;
    }
    // Calculate cosine distance between embeddings, multiply by org distance to nearest node
    async calculate_weighted_distance(target_embedding, orgChart) {
        if (!this.embedding || !target_embedding)
            return null;
        const cosDist = this.cosineDistance(this.embedding, target_embedding);
        const nearest = await this.find_nearest_org_node(orgChart);
        if (!nearest)
            return null;
        const orgDist = nearest.distance;
        return cosDist * orgDist;
    }
    cosineDistance(a, b) {
        var _a, _b;
        if (!a || !b || a.length === 0 || b.length === 0)
            return 1;
        const len = Math.min(a.length, b.length);
        let dot = 0;
        let na = 0;
        let nb = 0;
        for (let i = 0; i < len; i++) {
            const va = (_a = a[i]) !== null && _a !== void 0 ? _a : 0;
            const vb = (_b = b[i]) !== null && _b !== void 0 ? _b : 0;
            dot += va * vb;
            na += va * va;
            nb += vb * vb;
        }
        const denom = Math.sqrt(na) * Math.sqrt(nb);
        if (denom === 0)
            return 1;
        const cosSim = dot / denom;
        // clamp
        const cs = Math.max(-1, Math.min(1, cosSim));
        return 1 - cs;
    }
}
exports.Project = Project;
