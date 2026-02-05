"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const orgChart_1 = require("./orgChart");
const testCases = [
    {
        name: 'should maintain bi-directional consistency when adding a node with pre-defined children',
        test: () => {
            const parent = { id: 'p1', name: 'Parent', isActive: true };
            const child = { id: 'c1', name: 'Child', parentIds: ['p1'], isActive: true };
            const chart = new orgChart_1.OrgChart();
            chart.addNode(parent).addNode(child);
            const storedParent = chart.getNodeById('p1');
            const storedChild = chart.getNodeById('c1');
            expect(storedChild === null || storedChild === void 0 ? void 0 : storedChild.parentIds).toContain('p1');
            // Critical check: Did the parent get updated automatically?
            expect(storedParent === null || storedParent === void 0 ? void 0 : storedParent.childIds).toContain('c1');
        }
    },
    {
        name: 'should correctly clear multiple existing parents when moving a node',
        test: () => {
            // Setup: Child has parents P1 and P2
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'p1', name: 'Parent 1' });
            chart.addNode({ id: 'p2', name: 'Parent 2' });
            chart.addNode({ id: 'newP', name: 'New Parent' });
            chart.addNode({ id: 'c1', name: 'Child', parentIds: ['p1', 'p2'] });
            // Move Child to New Parent
            chart.moveNode('c1', 'newP');
            const child = chart.getNodeById('c1');
            const p1 = chart.getNodeById('p1');
            const p2 = chart.getNodeById('p2');
            const newP = chart.getNodeById('newP');
            expect(child === null || child === void 0 ? void 0 : child.parentIds).toHaveLength(1);
            expect(child === null || child === void 0 ? void 0 : child.parentIds).toBe('newP');
            // Ensure old parents no longer claim the child
            expect(p1 === null || p1 === void 0 ? void 0 : p1.childIds).not.toContain('c1');
            expect(p2 === null || p2 === void 0 ? void 0 : p2.childIds).not.toContain('c1');
            expect(newP === null || newP === void 0 ? void 0 : newP.childIds).toContain('c1');
        }
    },
    {
        name: 'should handle cyclic graphs gracefully during descendant traversal',
        test: () => {
            // Create Cycle: A -> B -> A
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'A', name: 'A', childIds: ['B'] });
            chart.addNode({ id: 'B', name: 'B', childIds: ['A'] });
            const descendants = chart.getDescendantIds('A');
            // Should find B, then stop (visited set logic), not infinite loop
            expect(descendants).toContain('B');
            expect(descendants.length).toBeGreaterThan(0);
        }
    },
    {
        name: 'should return fixed distance of 5 if target node is deactivated (Edge Case)',
        test: () => {
            const chart = new orgChart_1.OrgChart();
            // Logic found in shortestDistance: returns 5 if target is inactive
            chart.addNode({ id: 'A', name: 'Start', childIds: ['B'] });
            chart.addNode({ id: 'B', name: 'Target', isActive: false });
            // Actually distance is 1, but logic dictates 5 for inactive target
            const dist = chart.shortestDistance('A', 'B');
            expect(dist).toBe(5);
        }
    },
    {
        name: 'should return fixed distance of 5 if any traversed neighbor is deactivated',
        test: () => {
            // A -> B (inactive) -> C. 
            // Asking dist(A, C). Logic checks neighbors of A. B is neighbor.
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'A', name: 'Start', childIds: ['B'] });
            chart.addNode({ id: 'B', name: 'Middle', isActive: false, childIds: ['C'] });
            chart.addNode({ id: 'C', name: 'End', isActive: true });
            const dist = chart.shortestDistance('A', 'C');
            expect(dist).toBe(5);
        }
    },
    {
        name: 'should filter deactivated nodes from siblings by default',
        test: () => {
            // Parent -> [Child1 (active), Child2 (inactive), Child3 (active)]
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'p1', name: 'Parent', childIds: ['c1', 'c2', 'c3'] });
            chart.addNode({ id: 'c1', name: 'Child 1', parentIds: ['p1'] });
            chart.addNode({ id: 'c2', name: 'Child 2', parentIds: ['p1'], isActive: false });
            chart.addNode({ id: 'c3', name: 'Child 3', parentIds: ['p1'] });
            const siblings = chart.getSiblings('c1'); // default includeDeactivated = false
            expect(siblings.map(s => s.id)).toContain('c3');
            expect(siblings.map(s => s.id)).not.toContain('c2');
            expect(siblings.map(s => s.id)).not.toContain('c1'); // Should not contain self
        }
    }
];
describe('OrgChart Tests', () => {
    if (!testCases.length) {
        it('should have test cases defined', () => {
            expect(testCases.length).toBeGreaterThan(0);
        });
        return;
    }
    // Iterate over the manual test cases and execute the provided function
    testCases.forEach((tc) => {
        it(tc.name, tc.test);
    });
});
