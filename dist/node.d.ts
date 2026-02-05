export interface OrgNode {
    id: string;
    name: string;
    parentIds?: string[];
    childIds?: string[];
    contact?: string;
    isManager?: boolean;
    isActive?: boolean;
}
