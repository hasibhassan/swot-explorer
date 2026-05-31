import type { StorageProvider } from "@/lib/storage"

export function createD1Provider(): StorageProvider {
  throw new Error("D1 persistence is planned for the Cloudflare phase and is not active in v1.")
}
