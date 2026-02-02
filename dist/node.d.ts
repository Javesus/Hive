export interface OrgNode {
    id: string;
    name: string;
    parentIds?: string[];
    childIds?: string[];
    contact?: string;
    metadata?: Record<string, any>;
}
