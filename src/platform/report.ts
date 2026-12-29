import type { CapturedError } from './errors'

export interface ReportEnv {
  appVersion: string
  userAgent: string
  screen: string
  standalone: boolean
  now: number
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Local time as 'YYYY-MM-DD HH:mm'. */
export function formatStamp(ms: number): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** The error report a parent copies and sends. It has no names, words, photos or results in it. */
export function buildReport(env: ReportEnv, errors: CapturedError[]): string {
  return [
    'פטפוטים: דוח תקלות',
    `תאריך: ${formatStamp(env.now)}`,
    `גרסה: ${env.appVersion}`,
    `User agent: ${env.userAgent}`,
    `מסך: ${env.screen} · ${env.standalone ? 'standalone' : 'browser'}`,
    '',
    errors.length ? `שגיאות (${errors.length}):` : 'שגיאות: אין',
    ...errors.map((e) => `- ${formatStamp(e.ts)} [${e.where}] ${e.message}`),
  ].join('\n')
}
