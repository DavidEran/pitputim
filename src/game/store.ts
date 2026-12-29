import { useSyncExternalStore } from 'react'

/** A small observable state. The game scripts change it, and the screens show it. */
export interface Store<S extends object> {
  get(): S
  set(change: Partial<S>): void
  subscribe(listener: () => void): () => void
}

export function createStore<S extends object>(initial: S): Store<S> {
  let state = initial
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set(change) {
      state = { ...state, ...change }
      listeners.forEach((l) => l())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

export function useStore<S extends object>(store: Store<S>): S {
  return useSyncExternalStore(store.subscribe, store.get)
}

/** Taps on their way to a game script. A tap nobody waits for is dropped, so mashing does nothing. */
export class Inbox<T> {
  private waiting: ((value: T) => void) | null = null

  next(): Promise<T> {
    return new Promise((resolve) => {
      this.waiting = resolve
    })
  }

  send = (value: T): void => {
    const resolve = this.waiting
    this.waiting = null
    resolve?.(value)
  }
}
