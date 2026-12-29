import { useMemo, useState } from 'react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { KnownPage, LibraryPage, ReadyPage } from './AddPages'
import { BackupPage } from './BackupPage'
import { useParentData } from './data'
import { GuidePage } from './GuidePage'
import { MenuPage } from './MenuPage'
import type { Nav, Page } from './nav'
import { CropPage, PhotoPage } from './PhotoPage'
import { ProgressPage } from './ProgressPage'
import { RecordPage } from './RecordPage'
import { SetPage, SetsPage } from './SetsPage'
import { SettingsPage } from './SettingsPage'
import { HeardPage, RecapPage } from './SpeechPages'
import { WordPage } from './WordPage'

const MENU: Page = { name: 'menu' }

/** The parent area (spec §10): a pile of pages, with the menu at the bottom. */
export function ParentArea({
  start,
  onExit,
  needRefresh,
  update,
}: {
  start?: 'add-cards'
  onExit: () => void
  needRefresh: boolean
  update: () => void
}) {
  const [pages, setPages] = useState<Page[]>(start ? [MENU, { name: 'library' }] : [MENU])
  const [problem, setProblem] = useState('')
  const data = useParentData()

  const nav = useMemo<Nav>(
    () => ({
      open: (page) => setPages((p) => [...p, page]),
      swap: (page) => setPages((p) => [...p.slice(0, -1), page]),
      back: () => setPages((p) => (p.length > 1 ? p.slice(0, -1) : p)),
      exit: onExit,
      added: (setId, wordIds, then = 'known') =>
        setPages([
          MENU,
          { name: 'sets' },
          { name: 'set', id: setId },
          ...(then === 'later' ? [] : [{ name: then, wordIds }]),
        ]),
      attempt: (work) => {
        setProblem('')
        work().catch((e: unknown) => {
          recordError(browserStore(), 'parent', describeError(e))
          setProblem(describeError(e))
        })
      },
    }),
    [onExit],
  )

  if (!data) return null
  const page = pages[pages.length - 1]
  const props = { data, nav }

  function content() {
    switch (page.name) {
      case 'menu':
        return <MenuPage {...props} needRefresh={needRefresh} update={update} />
      case 'sets':
        return <SetsPage {...props} />
      case 'set':
        return <SetPage {...props} id={page.id} />
      case 'library':
        return <LibraryPage {...props} setId={page.setId} />
      case 'photo':
        return <PhotoPage {...props} setId={page.setId} />
      case 'crop':
        return <CropPage {...props} key={page.imageId} imageId={page.imageId} />
      case 'known':
        return <KnownPage {...props} wordIds={page.wordIds} />
      case 'record':
        return <RecordPage {...props} wordIds={page.wordIds} then={page.then} at={page.at} />
      case 'ready':
        return <ReadyPage {...props} />
      case 'word':
        return <WordPage {...props} id={page.id} />
      case 'recap':
        return <RecapPage {...props} />
      case 'heard':
        return <HeardPage {...props} />
      case 'progress':
        return <ProgressPage {...props} />
      case 'settings':
        return <SettingsPage {...props} />
      case 'backup':
        return <BackupPage {...props} />
      case 'guide':
        return <GuidePage {...props} />
    }
  }

  return (
    <div className="parent-area">
      {content()}
      {problem && (
        <div className="toast" role="alert">
          <span>
            הפעולה לא הצליחה. <small dir="ltr">{problem}</small>
          </span>
          <button type="button" className="button" onClick={() => setProblem('')}>
            סגירה
          </button>
        </div>
      )}
    </div>
  )
}
