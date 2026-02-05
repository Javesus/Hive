import { OrgChart } from './orgChart';
import { OrgNode } from './node';

export interface ProjectOptions {
  project_id: number;
  metadata?: Record<string, any>;
  body_text?: string;
  embedding?: number[] | null;
  related_node_id?: string | null;
  permissions?: string[]; // allowed node ids (as strings)
}

export class Project {
  project_id: number;
  metadata: Record<string, any>;
  body_text: string;
  embedding?: number[] | null;
  related_node_id?: string | null;
  permissions: string[];

  constructor(opts: ProjectOptions) {
    this.project_id = opts.project_id;
    this.metadata = opts.metadata ?? {};
    this.body_text = opts.body_text ?? '';
    this.embedding = opts.embedding ?? null;
    this.related_node_id = opts.related_node_id ?? null;
    this.permissions = opts.permissions ?? [];
  }

  // NOTE: Project-specific graph/distance logic has been moved to ProjectDistanceGraph

  private cosineDistance(a: number[], b: number[]): number {
    if (!a || !b || a.length === 0 || b.length === 0) return 1;
    const len = Math.min(a.length, b.length);
    let dot = 0;
    let na = 0;
    let nb = 0;
    for (let i = 0; i < len; i++) {
      const va = a[i] ?? 0;
      const vb = b[i] ?? 0;
      dot += va * vb;
      na += va * va;
      nb += vb * vb;
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    if (denom === 0) return 1;
    const cosSim = dot / denom;
    // clamp
    const cs = Math.max(-1, Math.min(1, cosSim));
    return 1 - cs;
  }
}
