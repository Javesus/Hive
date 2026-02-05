import { OrgChart } from './orgChart';
import { Project } from './project';
import { OrgNode } from './node';

export class ProjectDistanceGraph {
  private orgChart: OrgChart;
  private projects: Project[];
  private nodeIds: string[];
  private projectCount: Map<string, number>;

  constructor(orgChart: OrgChart, projects: Project[]) {
    this.orgChart = orgChart;
    this.projects = projects || [];
    this.nodeIds = (orgChart.getAllNodes() || []).map(n => n.id);
    this.projectCount = new Map();
    this.buildProjectCounts();
  }

  private buildProjectCounts() {
    for (const id of this.nodeIds) this.projectCount.set(id, 0);
    for (const p of this.projects) {
      if (!p.related_node_id) continue;
      const cur = this.projectCount.get(p.related_node_id) ?? 0;
      this.projectCount.set(p.related_node_id, cur + 1);
    }
  }

  // Edge weight combines org-graph shortest path and project co-involvement.
  // Formula: weight = orgDist / (1 + projectBonus) where projectBonus = 1 if both nodes have at least one project, else 0.
  private edgeWeight(a: string, b: string): number {
    if (a === b) return 0;
    const orgDist = this.orgChart.shortestDistance(a, b);
    if (orgDist < 0) return Number.POSITIVE_INFINITY;
    const cntA = this.projectCount.get(a) ?? 0;
    const cntB = this.projectCount.get(b) ?? 0;
    const projectBonus = cntA > 0 && cntB > 0 ? 1 : 0;
    return orgDist / (1 + projectBonus);
  }

  // Dijkstra over all nodes using edgeWeight; simple O(n^2) implementation suitable for moderate graphs.
  shortestCombinedDistance(startId: string, targetId: string): number {
    if (!this.nodeIds.includes(startId) || !this.nodeIds.includes(targetId)) return -1;
    const dist = new Map<string, number>();
    const visited = new Set<string>();
    for (const id of this.nodeIds) dist.set(id, Number.POSITIVE_INFINITY);
    dist.set(startId, 0);

    while (visited.size < this.nodeIds.length) {
      // find unvisited node with smallest dist
      let u: string | null = null;
      let best = Number.POSITIVE_INFINITY;
      for (const id of this.nodeIds) {
        if (visited.has(id)) continue;
        const d = dist.get(id) ?? Number.POSITIVE_INFINITY;
        if (d < best && this.orgChart.getNodeById(id)?.isActive) {
          best = d;
          u = id;
        }
      }
      if (u === null) break;
      if (best === Number.POSITIVE_INFINITY) break;
      if (u === targetId) break;

      visited.add(u);

      // relax neighbors (all nodes)
      for (const v of this.nodeIds) {
        if (visited.has(v)) continue;
        const w = this.edgeWeight(u, v);
        if (!isFinite(w)) continue;
        const alt = (dist.get(u) ?? Number.POSITIVE_INFINITY) + w;
        if (alt < (dist.get(v) ?? Number.POSITIVE_INFINITY)) dist.set(v, alt);
      }
    }

    const final = dist.get(targetId) ?? Number.POSITIVE_INFINITY;
    if (!isFinite(final)) return -1;
    return final;
  }
}
