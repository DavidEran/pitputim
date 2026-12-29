/** Asks the browser not to delete the data when space runs low. Never throws. */
export async function keepStorage(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}

export interface StorageStatus {
  persisted: boolean
  usedMb?: number
}

export async function storageStatus(): Promise<StorageStatus> {
  try {
    const [persisted, estimate] = await Promise.all([navigator.storage.persisted(), navigator.storage.estimate()])
    return { persisted, usedMb: estimate.usage === undefined ? undefined : estimate.usage / 1024 / 1024 }
  } catch {
    return { persisted: false }
  }
}
