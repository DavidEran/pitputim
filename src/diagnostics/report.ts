import type { PlayResult } from '../audio/audio'
import type { Recording } from '../audio/recorder'
import type { CapturedError } from '../platform/errors'

export type Answer = 'good' | 'weak' | 'once' | 'silent'

export const ANSWER_TEXT: Record<Answer, string> = {
  good: 'נשמע טוב פעמיים',
  weak: 'נשמע חלש',
  once: 'נשמע רק פעם אחת',
  silent: 'לא נשמע',
}

export interface ReportEnv {
  appVersion: string
  buildSha: string
  userAgent: string
  screen: string
  standalone: boolean
  now: number
}

/** One round of the check: what was recorded, how it played, and what the parent heard. */
export interface CheckRound {
  recording?: Recording
  plays: PlayResult[]
  answer?: Answer
  error?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const db = (value: number | null) =>
  value === null ? 'none' : Number.isFinite(value) ? `${value.toFixed(1)} dB` : 'silent'

/** Local time as 'YYYY-MM-DD HH:mm'. */
export function formatStamp(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function describePlay(r: PlayResult): string {
  return [`${r.outcome} ${r.ms} ms`, r.via, r.error].filter(Boolean).join(', ')
}

/** The plain-text report a parent copies and sends (spec §16). */
export function buildReport(round: CheckRound, env: ReportEnv, errors: CapturedError[]): string {
  const lines = [
    'פטפוטים: דוח בדיקת הקלטה',
    `תאריך: ${formatStamp(env.now)}`,
    `גרסה: ${env.appVersion} (${env.buildSha})`,
    `User agent: ${env.userAgent}`,
    `מסך: ${env.screen} · ${env.standalone ? 'standalone' : 'browser'}`,
    '',
    `תשובה: ${round.answer ? ANSWER_TEXT[round.answer] : 'אין עדיין'}`,
  ]
  const rec = round.recording
  if (rec) {
    lines.push(
      `recorded: ${rec.durationMs} ms, ${rec.mime || 'unknown type'}, mic released: ${rec.tracksEnded ? 'yes' : 'no'}`,
      `clip: ${(rec.blob.size / 1024).toFixed(0)} KB, ${rec.blob.type || 'unknown type'}`,
    )
    if (rec.levels) {
      const { peakDb, speechDb, gainDb } = rec.levels
      lines.push(`levels: peak ${db(peakDb)}, speech ${db(speechDb)}, boost ${db(gainDb)}`)
    }
    if (rec.levelError) lines.push(`leveling failed: ${rec.levelError}`)
  }
  round.plays.forEach((r, i) => lines.push(`play ${i + 1}: ${describePlay(r)}`))
  if (round.error) lines.push(`error: ${round.error}`)

  lines.push('')
  if (errors.length === 0) {
    lines.push('שגיאות: אין')
  } else {
    lines.push(`שגיאות (${errors.length}):`)
    for (const e of errors) lines.push(`- ${formatStamp(e.ts)} [${e.where}] ${e.message}`)
  }
  return lines.join('\n')
}
