"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectDistanceGraph = void 0;
class ProjectDistanceGraph {
    constructor(orgChart, projects) {
        this.orgChart = orgChart;
        this.projects = projects || [];
        this.nodeIds = (orgChart.getAllNodes() || []).map(n => n.id);
        this.projectCount = new Map();
        this.buildProjectCounts();
    }
    buildProjectCounts() {
        var _a;
        for (const id of this.nodeIds)
            this.projectCount.set(id, 0);
        for (const p of this.projects) {
            if (!p.related_node_id)
                continue;
            const cur = (_a = this.projectCount.get(p.related_node_id)) !== null && _a !== void 0 ? _a : 0;
            this.projectCount.set(p.related_node_id, cur + 1);
        }
    }
    // Edge weight combines org-graph shortest path and project co-involvement.
    // Formula: weight = orgDist / (1 + projectBonus) where projectBonus = 1 if both nodes have at least one project, else 0.
    edgeWeight(a, b) {
        var _a, _b;
        if (a === b)
            return 0;
        const orgDist = this.orgChart.shortestDistance(a, b);
        if (orgDist < 0)
            return Number.POSITIVE_INFINITY;
        const cntA = (_a = this.projectCount.get(a)) !== null && _a !== void 0 ? _a : 0;
        const cntB = (_b = this.projectCount.get(b)) !== null && _b !== void 0 ? _b : 0;
        const projectBonus = cntA > 0 && cntB > 0 ? 1 : 0;
        return orgDist / (1 + projectBonus);
    }
    // Dijkstra over all nodes using edgeWeight; simple O(n^2) implementation suitable for moderate graphs.
    shortestCombinedDistance(startId, targetId) {
        var _a, _b, _c, _d;
        if (!this.nodeIds.includes(startId) || !this.nodeIds.includes(targetId))
            return -1;
        const dist = new Map();
        const visited = new Set();
        for (const id of this.nodeIds)
            dist.set(id, Number.POSITIVE_INFINITY);
        dist.set(startId, 0);
        while (visited.size < this.nodeIds.length) {
            // find unvisited node with smallest dist
            let u = null;
            let best = Number.POSITIVE_INFINITY;
            for (const id of this.nodeIds) {
                if (visited.has(id))
                    continue;
                const d = (_a = dist.get(id)) !== null && _a !== void 0 ? _a : Number.POSITIVE_INFINITY;
                if (d < best) {
                    best = d;
                    u = id;
                }
            }
            if (u === null)
                break;
            if (best === Number.POSITIVE_INFINITY)
                break;
            if (u === targetId)
                break;
            visited.add(u);
            // relax neighbors (all nodes)
            for (const v of this.nodeIds) {
                if (visited.has(v))
                    continue;
                const w = this.edgeWeight(u, v);
                if (!isFinite(w))
                    continue;
                const alt = ((_b = dist.get(u)) !== null && _b !== void 0 ? _b : Number.POSITIVE_INFINITY) + w;
                if (alt < ((_c = dist.get(v)) !== null && _c !== void 0 ? _c : Number.POSITIVE_INFINITY))
                    dist.set(v, alt);
            }
        }
        const final = (_d = dist.get(targetId)) !== null && _d !== void 0 ? _d : Number.POSITIVE_INFINITY;
        if (!isFinite(final))
            return -1;
        return final;
    }
}
exports.ProjectDistanceGraph = ProjectDistanceGraph;
