import { OrgNode } from './node';
export type TestCase = {
    description?: string;
    nodes: OrgNode[];
    method?: string;
    action?: 'update' | 'remove' | 'move';
    args?: any[];
    expected?: any;
    project?: any;
};
export declare class TestParser {
    private handlers;
    registerHandler(kind: string, fn: (obj: any) => TestCase): void;
    parseFile(filePath?: string): Promise<TestCase[]>;
    parseText(raw: string): TestCase[];
}
export declare function parseTestText(raw: string): TestCase[];
export declare function parseTestFile(filePath?: string): Promise<TestCase[]>;
