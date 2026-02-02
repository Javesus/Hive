import { OrgChart } from './orgChart';
import { OrgNode } from './node';
export interface ProjectOptions {
    project_id: string | number;
    metadata?: Record<string, any>;
    body_text?: string;
    embedding?: number[] | null;
    related_node_id?: string | null;
}
export declare class Project {
    project_id: string | number;
    metadata: Record<string, any>;
    body_text: string;
    embedding?: number[] | null;
    related_node_id?: string | null;
    constructor(opts: ProjectOptions);
    find_nearest_org_node(orgChart: OrgChart): Promise<{
        node: OrgNode;
        distance: number;
    } | null>;
    calculate_weighted_distance(target_embedding: number[], orgChart: OrgChart): Promise<number | null>;
    private cosineDistance;
}
