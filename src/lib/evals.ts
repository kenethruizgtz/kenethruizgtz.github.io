export interface Turn { who: 'user' | 'agent'; text: string }
export interface EvalCase {
  id: string; label: string; scenario: string; expected: string; actual: string;
  pass: boolean; detail?: string; transcript?: Turn[];
}
export interface EvalRun {
  ranAt: string; model?: string; source: string; passed: number; total: number; cases: EvalCase[];
}

const files = import.meta.glob<EvalRun>('../data/evals/*.json', { eager: true, import: 'default' });

export function evalsFor(slug: string): EvalRun {
  const run = files[`../data/evals/${slug}.json`];
  if (!run) throw new Error(`No eval data for ${slug}`);
  return run;
}
