import type { StorageProvider } from "@/lib/storage"
import type { Run, SavedComparison } from "@/lib/types"

const runsKey = "swot-explorer:runs"
const comparisonsKey = "swot-explorer:comparisons"

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback
  }

  try {
    const value = window.localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export const localStorageProvider: StorageProvider = {
  listRuns() {
    return readJson<Run[]>(runsKey, [])
  },
  saveRun(run) {
    const existing = readJson<Run[]>(runsKey, [])
    const next = [run, ...existing.filter((item) => item.id !== run.id)].slice(0, 24)
    writeJson(runsKey, next)
    return next
  },
  deleteRun(runId) {
    const next = readJson<Run[]>(runsKey, []).filter((run) => run.id !== runId)
    writeJson(runsKey, next)
    return next
  },
  listComparisons() {
    return readJson<SavedComparison[]>(comparisonsKey, [])
  },
  saveComparison(comparison) {
    const existing = readJson<SavedComparison[]>(comparisonsKey, [])
    const next = [comparison, ...existing.filter((item) => item.id !== comparison.id)].slice(0, 12)
    writeJson(comparisonsKey, next)
    return next
  },
}
