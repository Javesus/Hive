"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Project = void 0;
class Project {
    constructor(opts) {
        var _a, _b, _c, _d, _e;
        this.project_id = opts.project_id;
        this.metadata = (_a = opts.metadata) !== null && _a !== void 0 ? _a : {};
        this.body_text = (_b = opts.body_text) !== null && _b !== void 0 ? _b : '';
        this.embedding = (_c = opts.embedding) !== null && _c !== void 0 ? _c : null;
        this.related_node_id = (_d = opts.related_node_id) !== null && _d !== void 0 ? _d : null;
        this.permissions = (_e = opts.permissions) !== null && _e !== void 0 ? _e : [];
    }
    // NOTE: Project-specific graph/distance logic has been moved to ProjectDistanceGraph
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
