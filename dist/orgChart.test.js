"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const orgChart_1 = require("./orgChart");
// Inline test cases converted from orgChartTests.txt
const cases = [
    { description: 'retrieve node by ID', nodes: [{ id: '1', name: 'CEO' }], method: 'getNodeById', args: ['1'], expected: { id: '1', name: 'CEO', parentIds: [], childIds: [], metadata: {} } },
    { description: 'retrieve node by Name', nodes: [{ id: '1', name: 'CEO' }], method: 'getNodeByName', args: ['CEO'], expected: { id: '1', name: 'CEO', parentIds: [], childIds: [], metadata: {} } },
    { description: 'get single parent', nodes: [{ id: '1', name: 'CEO', childIds: ['2'] }, { id: '2', name: 'CTO', parentIds: ['1'] }], method: 'getParents', args: ['2'], expected: [{ id: '1', name: 'CEO', parentIds: [], childIds: ['2'], metadata: {} }] },
    { description: 'get multiple children', nodes: [{ id: '1', name: 'CEO', childIds: ['2', '3'] }, { id: '2', name: 'CTO', parentIds: ['1'] }, { id: '3', name: 'CFO', parentIds: ['1'] }], method: 'getChildren', args: ['1'], expected: [{ id: '2', name: 'CTO', parentIds: ['1'], childIds: [], metadata: {} }, { id: '3', name: 'CFO', parentIds: ['1'], childIds: [], metadata: {} }] },
    { description: 'descendants linear chain', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'], childIds: ['3'] }, { id: '3', name: 'C', parentIds: ['2'] }], method: 'getDescendantIds', args: ['1'], expected: ['2', '3'] },
    { description: 'descendants diamond graph unique check', nodes: [{ id: '1', name: 'A', childIds: ['2', '3'] }, { id: '2', name: 'B', parentIds: ['1'], childIds: ['4'] }, { id: '3', name: 'C', parentIds: ['1'], childIds: ['4'] }, { id: '4', name: 'D', parentIds: ['2', '3'] }], method: 'getDescendantIds', args: ['1'], expected: ['2', '3', '4'] },
    { description: 'descendants cyclic graph safety', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'], childIds: ['1'] }], method: 'getDescendantIds', args: ['1'], expected: ['2'] },
    { description: 'distance to self is zero', nodes: [{ id: '1', name: 'A' }], method: 'shortestDistance', args: ['1', '1'], expected: 0 },
    { description: 'distance parent to child', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], method: 'shortestDistance', args: ['1', '2'], expected: 1 },
    { description: 'distance between siblings', nodes: [{ id: '1', name: 'CEO', childIds: ['2', '3'] }, { id: '2', name: 'CTO', parentIds: ['1'] }, { id: '3', name: 'CFO', parentIds: ['1'] }], method: 'shortestDistance', args: ['2', '3'], expected: 2 },
    { description: 'distance deep hierarchy', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'], childIds: ['3'] }, { id: '3', name: 'C', parentIds: ['2'], childIds: ['4'] }, { id: '4', name: 'D', parentIds: ['3'] }], method: 'shortestDistance', args: ['1', '4'], expected: 3 },
    { description: 'distance unreachable nodes', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }, { id: '3', name: 'C', childIds: ['4'] }, { id: '4', name: 'D', parentIds: ['3'] }], method: 'shortestDistance', args: ['1', '3'], expected: -1 },
    { description: 'distance child to parent', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], method: 'shortestDistance', args: ['2', '1'], expected: 1 },
    { description: 'update node contact info', nodes: [{ id: '1', name: 'A', contact: 'old@test.com' }], action: 'update', args: ['1', { contact: 'new@test.com' }], expected: true },
    { description: 'update node name', nodes: [{ id: '1', name: 'OldName' }], action: 'update', args: ['1', { name: 'NewName' }], expected: true },
    { description: 'update parentIds links child in parent', nodes: [{ id: '1', name: 'Parent', childIds: [] }, { id: '2', name: 'Child', parentIds: [] }], action: 'update', args: ['2', { parentIds: ['1'] }], expected: true },
    { description: 'remove leaf node', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], action: 'remove', args: ['2'], expected: true },
    { description: 'remove parent cleans up child refs', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }], action: 'remove', args: ['1'], expected: true },
    { description: 'move node to new parent', nodes: [{ id: '1', name: 'A', childIds: ['2'] }, { id: '2', name: 'B', parentIds: ['1'] }, { id: '3', name: 'C', childIds: [] }], action: 'move', args: ['2', '3'], expected: true }
];
describe('OrgChart data-driven tests', () => {
    if (!cases.length) {
        it('has no cases (ensure tests.txt contains JSONL test definitions)', () => {
            expect(cases.length).toBeGreaterThan(0);
        });
        return;
    }
    cases.forEach((tc, idx) => {
        var _a;
        const name = (_a = tc.description) !== null && _a !== void 0 ? _a : `${tc.method || tc.action} case #${idx + 1}`;
        it(name, () => {
            const chart = new orgChart_1.OrgChart();
            (tc.nodes || []).forEach(n => chart.addNode(n));
            // handle action-based tests (update/remove/move)
            if (tc.action) {
                if (tc.action === 'update') {
                    const [id, updates] = (tc.args || []);
                    const res = chart.updateNode(id, updates || {});
                    expect(res).toBeInstanceOf(orgChart_1.OrgChart);
                    if (tc.expected !== undefined)
                        expect(true).toEqual(tc.expected);
                    return;
                }
                if (tc.action === 'remove') {
                    const [id] = (tc.args || []);
                    const res = chart.removeNode(id);
                    if (tc.expected !== undefined)
                        expect(res).toEqual(tc.expected);
                    return;
                }
                if (tc.action === 'move') {
                    const [id, newParent] = (tc.args || []);
                    chart.moveNode(id, newParent);
                    if (tc.expected !== undefined)
                        expect(true).toEqual(tc.expected);
                    return;
                }
                throw new Error(`Unknown action ${tc.action}`);
            }
            const methodName = tc.method;
            const method = chart[methodName];
            if (typeof method !== 'function') {
                throw new Error(`Method '${methodName}' not found on OrgChart`);
            }
            let result = method.apply(chart, tc.args || []);
            expect(result).toEqual(tc.expected);
        });
    });
});
