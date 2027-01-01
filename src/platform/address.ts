import { SITES } from '../pwa/manifest'

/**
 * The trial address shows the next version before it goes live (CONTRIBUTING.md). Both are on the same site, so the
 * trial keeps its data under other names: a version that is only being tried must not touch what a family has.
 */
export const TRIAL = import.meta.env.BASE_URL === SITES.next.base

export const DB_NAME = TRIAL ? 'pitputim-next' : 'pitputim'

/** A key in localStorage or sessionStorage. */
export const storageKey = (name: string): string => `${DB_NAME}.${name}`

const site = TRIAL ? SITES.next : SITES.live
export const NAME = site.name
export const ICON = `${import.meta.env.BASE_URL}${site.icons}icon.svg`

/** What people send to each other, and to their own tablet. */
export const LINK = `https://davideran.github.io${site.base}`
