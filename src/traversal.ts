// TraversalMethod is intentionally generic to avoid tight coupling.
export type TraversalMethod = (chart: any, startId: string, options?: any) => string[];
