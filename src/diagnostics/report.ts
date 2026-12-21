import type { CapturedError } from '../platform/errors'
import { CHECKS } from './checks'
import type { DiagState, Verdict } from './store'

export interface ReportEnv {
  appVersion: string
  buildSha: string
  userAgent: string
  screen: string
  standalone: boolean
  now: number
}

export const VERDICT_TEXT: Record<Verdict, string> = {
  pass: '✓ עבד',
  fail: '✗ לא עבד',
  untested: '– לא נבדק',
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Local time as 'YYYY-MM-DD HH:mm'. */
export function formatStamp(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Local time as 'HH:mm:ss', for labelling facts recorded during a check. */
/** Date and time with seconds, for facts tapped more than once a minute. */
export function formatStampSeconds(ms: number): string {
  return `${formatStamp(ms)}:${pad(new Date(ms).getSeconds())}`
}

export function formatClock(ms: number): string {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** The plain-text report a parent copies and sends (spec §16). */
export function buildReport(state: DiagState, env: ReportEnv, errors: CapturedError[]): string {
  const lines = [
    'פטפוטים: דוח בדיקת התאמה לאייפד (שלב 0)',
    `תאריך: ${formatStamp(env.now)}`,
    `גרסה: ${env.appVersion} (${env.buildSha})`,
    `מכשיר: ${state.deviceNote.trim() || '—'}`,
    `User agent: ${env.userAgent}`,
    `מסך: ${env.screen} · ${env.standalone ? 'standalone' : 'browser'}`,
    '',
  ]

  for (const meta of CHECKS) {
    const result = state.checks[meta.id]
    lines.push(`${meta.id}. ${meta.title}: ${VERDICT_TEXT[result.verdict]}`)
    for (const [key, value] of Object.entries(result.facts)) lines.push(`   ${key}: ${value}`)
    if (result.note.trim()) lines.push(`   הערה: ${result.note.trim()}`)
  }

  lines.push('')
  if (errors.length === 0) {
    lines.push('שגיאות: אין')
  } else {
    lines.push(`שגיאות (${errors.length}):`)
    for (const e of errors) lines.push(`- ${formatStamp(e.ts)} [${e.where}] ${e.message}`)
  }
  return lines.join('\n')
}
