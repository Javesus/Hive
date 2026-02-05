export interface ProjectOptions {
    project_id: number;
    metadata?: Record<string, any>;
    body_text?: string;
    embedding?: number[] | null;
    related_node_id?: string | null;
    permissions?: string[];
}
export declare class Project {
    project_id: number;
    metadata: Record<string, any>;
    body_text: string;
    embedding?: number[] | null;
    related_node_id?: string | null;
    permissions: string[];
    constructor(opts: ProjectOptions);
    private cosineDistance;
}
