export interface FoldResult<T> {
  fixtures: T[];
  indices: number[];
  observationCount: number;
}

/** Selects whole JSON fixtures that collectively cover every observed shape. */
export declare function foldFixtures<T>(fixtures: readonly T[]): FoldResult<T>;
