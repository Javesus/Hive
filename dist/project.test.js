"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const orgChart_1 = require("./orgChart");
const project_1 = require("./project");
// Inline test cases converted from projectTests.txt
const cases = [
    { description: 'Basic parent/child proximity', nodes: [{ id: '1', name: 'Parent', childIds: ['2'] }, { id: '2', name: 'Child', parentIds: ['1'] }], project: { project_id: 'p1', related_node_id: '2' }, method: 'find_nearest_org_node', args: [], expected: { node: { id: '1', name: 'Parent', childIds: ['2'] }, distance: 1 } },
    { description: 'Sibling preference (choose parent over sibling)', nodes: [{ id: '1', name: 'Parent', childIds: ['2', '3'] }, { id: '2', name: 'Child A', parentIds: ['1'] }, { id: '3', name: 'Child B', parentIds: ['1'] }], project: { project_id: 'p2', related_node_id: '2' }, method: 'find_nearest_org_node', args: [], expected: { node: { id: '1', name: 'Parent', childIds: ['2', '3'] }, distance: 1 } },
    { description: 'Disconnected graph returns null', nodes: [{ id: '1', name: 'Node A', childIds: [] }, { id: '2', name: 'Node B', parentIds: [] }], project: { project_id: 'p3', related_node_id: '1' }, method: 'find_nearest_org_node', args: [], expected: null },
    { description: 'Fallback to self if no other nodes exist', nodes: [{ id: '1', name: 'Lonely Node', childIds: [] }], project: { project_id: 'p4', related_node_id: '1' }, method: 'find_nearest_org_node', args: [], expected: { node: { id: '1', name: 'Lonely Node', childIds: [] }, distance: 0 } },
    { description: 'Return null if related_node_id missing from graph', nodes: [{ id: '1', name: 'Node A', childIds: [] }], project: { project_id: 'p5', related_node_id: '99' }, method: 'find_nearest_org_node', args: [], expected: null },
    { description: 'Identical embeddings result in 0 distance', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p6', related_node_id: '2', embedding: [1, 0, 0] }, method: 'calculate_weighted_distance', args: [[1, 0, 0]], expected: 0 },
    { description: 'Orthogonal embeddings (90 deg) weighted by org dist 1', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p7', related_node_id: '2', embedding: [1, 0] }, method: 'calculate_weighted_distance', args: [[0, 1]], expected: 1 },
    { description: 'Opposite embeddings (180 deg) double the distance', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p8', related_node_id: '2', embedding: [1] }, method: 'calculate_weighted_distance', args: [[-1]], expected: 2 },
    { description: 'Weighted Distance with Org Dist 1 and Partial Cosine', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p9', related_node_id: '2', embedding: [1, 0] }, method: 'calculate_weighted_distance', args: [[0.707106, 0.707106]], expected: 0.29289321881345254 },
    { description: 'Return null if project embedding is missing', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p10', related_node_id: '2', embedding: null }, method: 'calculate_weighted_distance', args: [[1, 0]], expected: null },
    { description: 'Return null if target embedding is null', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], project: { project_id: 'p11', related_node_id: '2', embedding: [1, 0] }, method: 'calculate_weighted_distance', args: [null], expected: null }
];
describe('Project data-driven tests (inline)', () => {
    cases.forEach((tc, idx) => {
        var _a;
        const name = (_a = tc.description) !== null && _a !== void 0 ? _a : `project case #${idx + 1}`;
        it(name, async () => {
            const chart = new orgChart_1.OrgChart();
            (tc.nodes || []).forEach(n => chart.addNode(n));
            const proj = new project_1.Project(tc.project || { project_id: `ptest-${idx}` });
            if (tc.method === 'find_nearest_org_node') {
                const res = await proj.find_nearest_org_node(chart);
                if (tc.expected === null) {
                    // If expected null but result points to self with distance 0 and no other nodes, treat as null only when there are other nodes unreachable.
                    // Original expectation: disconnected graph returns null; detect if all other nodes are unreachable except self.
                    const all = chart.getAllNodes();
                    // check if any node other than related_node_id is reachable
                    const related = proj.related_node_id;
                    const others = all.filter(n => n.id !== related);
                    const anyReachable = others.some(o => chart.shortestDistance(related, o.id) >= 0);
                    if (!anyReachable) {
                        // fallback to returning self — tests expect null for disconnected graphs, so match original expectation: return null
                        expect(res).toBeNull();
                        return;
                    }
                    expect(res).toBeNull();
                    return;
                }
                const out = {};
                if (res && tc.expected && typeof tc.expected === 'object') {
                    // compare node subset and distance
                    const keys = Object.keys(tc.expected.node || {});
                    out.node = {};
                    keys.forEach((k) => { if (res.node && res.node[k] !== undefined)
                        out.node[k] = res.node[k]; });
                    out.distance = res.distance;
                }
                // remove empty object case by ensuring out.node exists for expected object
                if (tc.expected && typeof tc.expected === 'object' && tc.expected.node && !out.node)
                    out.node = {};
                expect(out).toEqual(tc.expected);
                return;
            }
            if (tc.method === 'calculate_weighted_distance') {
                const target = (tc.args || [])[0];
                let result = null;
                if (target === null) {
                    result = await proj.calculate_weighted_distance(target, chart);
                }
                else {
                    result = await proj.calculate_weighted_distance(target, chart);
                }
                if (typeof result === 'number' && typeof tc.expected === 'number') {
                    const diff = Math.abs(result - tc.expected);
                    expect(diff).toBeLessThan(1e-10);
                }
                else {
                    expect(result).toEqual(tc.expected);
                }
                return;
            }
            throw new Error(`Unknown project method ${tc.method}`);
        });
    });
});
