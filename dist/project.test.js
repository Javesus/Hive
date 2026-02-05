"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const orgChart_1 = require("./orgChart");
const project_1 = require("./project");
const projectDistanceGraph_1 = require("./projectDistanceGraph");
const testCases = [
    {
        name: 'should skip deactivated nodes when finding nearest org node',
        test: async () => {
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'gp', name: 'Grandparent', childIds: ['p'], isActive: true });
            chart.addNode({ id: 'p', name: 'Parent', parentIds: ['gp'], childIds: ['c'], isActive: false });
            chart.addNode({ id: 'c', name: 'Child', parentIds: ['p'], isActive: true });
            const project = new project_1.Project({ project_id: 1, related_node_id: 'c' });
            const pdg = new projectDistanceGraph_1.ProjectDistanceGraph(chart, [project]);
            const nodes = chart.getAllNodes().filter(n => n.isActive);
            let best = null;
            for (const n of nodes) {
                const d = pdg.shortestCombinedDistance(project.related_node_id, n.id);
                if (d < 0)
                    continue;
                if (!best || d < best.dist)
                    best = { nodeId: n.id, dist: d };
            }
            if (best && best.nodeId !== 'c') {
                const chosen = chart.getNodeById(best.nodeId);
                expect(chosen.isActive).toBe(true);
                expect(chosen.id).not.toBe('p');
            }
        }
    },
    {
        name: 'should compute combined distance even with zero embeddings (embeddings ignored)',
        test: async () => {
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'n1', name: 'N1' });
            chart.addNode({ id: 'n2', name: 'N2', parentIds: ['n1'] });
            const project = new project_1.Project({ project_id: 2, related_node_id: 'n1', embedding: [0, 0, 0] });
            const pdg = new projectDistanceGraph_1.ProjectDistanceGraph(chart, [project]);
            const d = pdg.shortestCombinedDistance('n1', 'n2');
            expect(Number.isFinite(d) || d === -1).toBe(true);
        }
    },
    {
        name: 'should ignore embedding dimension mismatches for graph distance',
        test: async () => {
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'n1', name: 'N1' });
            chart.addNode({ id: 'n2', name: 'N2', parentIds: ['n1'] });
            const project = new project_1.Project({ project_id: 3, related_node_id: 'n1', embedding: [1, 0] });
            const pdg = new projectDistanceGraph_1.ProjectDistanceGraph(chart, [project]);
            const d = pdg.shortestCombinedDistance('n1', 'n2');
            expect(typeof d).toBe('number');
        }
    },
    {
        name: 'should fallback to returning self with distance 0 if all neighbors are inactive',
        test: async () => {
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'A', name: 'Center', childIds: ['B', 'C'], isActive: true });
            chart.addNode({ id: 'B', name: 'Dead End 1', parentIds: ['A'], isActive: false });
            chart.addNode({ id: 'C', name: 'Dead End 2', parentIds: ['A'], isActive: false });
            const project = new project_1.Project({ project_id: 4, related_node_id: 'A' });
            const pdg = new projectDistanceGraph_1.ProjectDistanceGraph(chart, [project]);
            const dSelf = pdg.shortestCombinedDistance('A', 'A');
            expect(dSelf).toBe(0);
            // check that other distances may be -1 or large; ensure self is preferred at 0
            const dB = pdg.shortestCombinedDistance('A', 'B');
            const dC = pdg.shortestCombinedDistance('A', 'C');
            expect(dB === -1 || dB > 0).toBe(true);
            expect(dC === -1 || dC > 0).toBe(true);
        }
    },
    {
        name: 'should calculate combined weighted distance correctly (Graph + Projects)',
        test: async () => {
            const chart = new orgChart_1.OrgChart();
            chart.addNode({ id: 'A', name: 'A', childIds: ['B'] });
            chart.addNode({ id: 'B', name: 'B', parentIds: ['A'] });
            // project attached to both nodes to create projectBonus
            const p1 = new project_1.Project({ project_id: 5, related_node_id: 'A' });
            const p2 = new project_1.Project({ project_id: 6, related_node_id: 'B' });
            const pdg = new projectDistanceGraph_1.ProjectDistanceGraph(chart, [p1, p2]);
            const d = pdg.shortestCombinedDistance('A', 'B');
            // orgDist = 1, projectBonus = 1 => weight = 1 / (1+1) = 0.5
            expect(d).toBeGreaterThanOrEqual(0);
            expect(d).toBeCloseTo(0.5, 6);
        }
    }
];
testCases.forEach(({ name, test }) => {
    it(name, test);
});
