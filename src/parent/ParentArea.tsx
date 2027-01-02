import { useMemo, useState } from 'react'
import { describeError, recordError } from '../platform/errors'
import { browserStore } from '../platform/kv'
import { ExistingPage, KnownPage, LibraryPage, NewSetPage, ReadyPage } from './AddPages'
import { BackupPage } from './BackupPage'
import { AvatarPage, ChildPage, ChildrenPage } from './ChildrenPages'
import { useParentData } from './data'
import { MenuPage } from './MenuPage'
import type { Nav, Page } from './nav'
import { leaveField } from './parts'
import { CutPage } from './CutPage'
import { CropPage, PhotoPage } from './PhotoPage'
import { ProgressPage } from './ProgressPage'
import { RecordPage } from './RecordPage'
import { SaidPage } from './SaidPage'
import { SetPage, SetsPage } from './SetsPage'
import { SettingsPage } from './SettingsPage'
import { StartPage } from './StartPages'
import { PicturePage, VoicePage } from './SwapPages'
import { NewStoryPage, StoriesPage, StoryPage } from './StoryPages'
import { WordPage } from './WordPage'

const MENU: Page = { name: 'menu' }

/** The pages that the main screen leads to. */
const STARTS = {
  'add-cards': { name: 'library' },
  sets: { name: 'sets' },
  known: { name: 'known' },
  children: { name: 'children' },
  stories: { name: 'stories' },
} satisfies Record<string, Page>
export type ParentStart = keyof typeof STARTS

/** The parent area (spec §10): a pile of pages, with the menu at the bottom. */
export function ParentArea({
  start,
  record,
  onExit,
  onReady,
  needRefresh,
  update,
}: {
  start?: ParentStart
  /** Opens with the recording of these words. */
  record?: string[]
  onExit: () => void
  /** The cards are ready, and somebody tapped "play". */
  onReady: () => void
  needRefresh: boolean
  update: () => void
}) {
  const [pages, setPages] = useState<Page[]>(() => [MENU, ...(record ? [{ name: 'record' as const, wordIds: record }] : start ? [STARTS[start]] : [])])
  const [problem, setProblem] = useState('')
  const data = useParentData()

  const nav = useMemo<Nav>(() => {
    /** What is being written on this page is saved first. */
    const go = (to: (pages: Page[]) => Page[]) => {
      leaveField()
      setPages(to)
    }
    return {
      open: (page) => go((p) => [...p, page]),
      swap: (page) => go((p) => [...p.slice(0, -1), page]),
      back: () => go((p) => (p.length > 1 ? p.slice(0, -1) : p)),
      lead: (...to) => go(() => [MENU, ...to]),
      exit: () => {
        leaveField()
        onExit()
      },
      added: (setId, wordIds, then = 'known') =>
        go(() => [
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
    }
  }, [onExit])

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
        return <LibraryPage {...props} target={page} />
      case 'photo':
        return <PhotoPage {...props} target={page} wordIds={page.wordIds} />
      case 'existing':
        return <ExistingPage {...props} target={page} />
      case 'new-set':
        return <NewSetPage {...props} />
      case 'crop':
        return <CropPage {...props} key={page.imageId} imageId={page.imageId} />
      case 'picture':
        return <PicturePage {...props} id={page.id} imageId={page.imageId} />
      case 'voice':
        return <VoicePage {...props} id={page.id} />
      case 'cut':
        return <CutPage {...props} setId={page.setId} />
      case 'known':
        return <KnownPage {...props} wordIds={page.wordIds} />
      case 'record':
        return <RecordPage {...props} wordIds={page.wordIds} then={page.then} at={page.at} />
      case 'ready':
        return <ReadyPage {...props} onPlay={onReady} />
      case 'stories':
        return <StoriesPage {...props} />
      case 'story':
        return <StoryPage {...props} id={page.id} />
      case 'new-story':
        return <NewStoryPage {...props} />
      case 'word':
        return <WordPage {...props} id={page.id} />
      case 'progress':
        return (
          <ProgressPage
            {...props}
            tab={page.tab ?? 'summary'}
            // Kept with the page, so that coming back from a word opens the same tab.
            onTab={(tab) => nav.swap({ name: 'progress', tab })}
          />
        )
      case 'said':
        return <SaidPage {...props} dayKey={page.dayKey} />
      case 'children':
        return <ChildrenPage {...props} />
      case 'child':
        return <ChildPage {...props} key={page.id} id={page.id} />
      case 'avatar':
        return <AvatarPage {...props} id={page.id} />
      case 'start':
        return <StartPage {...props} step={page.step} />
      case 'settings':
        return <SettingsPage {...props} />
      case 'backup':
        return <BackupPage {...props} />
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
