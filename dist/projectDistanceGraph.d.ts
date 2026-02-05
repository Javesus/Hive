import { OrgChart } from './orgChart';
import { Project } from './project';
export declare class ProjectDistanceGraph {
    private orgChart;
    private projects;
    private nodeIds;
    private projectCount;
    constructor(orgChart: OrgChart, projects: Project[]);
    private buildProjectCounts;
    private edgeWeight;
    shortestCombinedDistance(startId: string, targetId: string): number;
}
