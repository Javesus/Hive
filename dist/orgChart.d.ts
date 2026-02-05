import { OrgNode } from './node';
import { TraversalMethod } from './traversal';
export declare class OrgChart {
    private nodes;
    private nameIndex;
    private traversalMethods;
    constructor(initialNodes?: OrgNode[]);
    addNode(node: OrgNode): this;
    getNodeById(id: string): OrgNode | undefined;
    getNodeByName(name: string): OrgNode | undefined;
    getParentIds(id: string): string[];
    getChildIds(id: string): string[];
    getParents(id: string, includeDeactivated?: boolean): OrgNode[];
    getChildren(id: string, includeDeactivated?: boolean): OrgNode[];
    getDescendantIds(id: string): string[];
    getDescendants(id: string): OrgNode[];
    withTraversal(name: string, fn: TraversalMethod): this;
    traverse(name: string, startId: string, options?: any): string[];
    shortestDistance(aId: string, bId: string): number;
    updateNode(id: string, updates: Partial<OrgNode>): this;
    removeNode(id: string): boolean;
    moveNode(id: string, newParentId: string): this;
    getAllNodes(): OrgNode[];
    getSiblings(id: string, includeDeactivated?: boolean): OrgNode[];
}
