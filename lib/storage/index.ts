import type { Run, SavedComparison } from "@/lib/types"

export type StorageProvider = {
  listRuns(): Run[]
  saveRun(run: Run): Run[]
  deleteRun(runId: string): Run[]
  listComparisons(): SavedComparison[]
  saveComparison(comparison: SavedComparison): SavedComparison[]
}
