export type Origin =
  | { kind: 'local' }
  | {
      kind: 'mathlib';
      commit: string;
      path: string;
      first: number;
      last: number;
      blob: string;
      toolchain: string;
    };

export type Lesson = {
  id: string;
  title: string;
  text: string;
  sha256: string;
  origin: Origin;
};

export type Pack = {
  schema: 1;
  dictCommit: string;
  aliases: [string, string][];
  lessons: Lesson[];
};

export type Run = {
  generation: number;
  lessonId: string;
  packHash: string;
  phase: 'ready' | 'live' | 'paused' | 'done';
  i: number;
  correctIndex: number;
  pending: string;
  ok: number;
  bad: number;
  activeMs: number;
  since: number | null;
};
