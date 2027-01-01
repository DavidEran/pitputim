import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { audio } from '../audio/audio'
import type { PlaceId, StickerAward } from '../db/types'
import { Confetti } from '../game/Confetti'
import { giveSticker, openPage, stick, type Kit } from '../game/kit'
import type { SoundName } from '../game/run'
import { inside, isFull, nextPlaces, onPage, waiting } from '../theme/album'
import { pageUrl, placeOf } from '../theme/places'
import { sound } from '../theme/sounds'
import { Sticker } from '../theme/Sticker'
import { isSpecial, widthOf } from '../theme/stickers'
import { WORLDS } from '../theme/worlds'
import { BackIcon, PlusIcon, TipIcon } from '../ui/icons'
import { ParentSticker } from '../ui/ParentSticker'

const REASONS: Record<StickerAward['reason'], string> = {
  gift: 'מדבקה מפעם',
  perfect: 'על משחק בלי אף טעות',
  race: 'על ניצחון במירוץ',
  set: 'על סט שכל המילים בו מוכרות',
  parent: 'מההורה',
}

/** A finger that moved less than this only tapped. */
const TAP = 8
/** How many new stickers fit at the side. */
const TRAY = 4
/** Pages that are this near show their stickers in the row of pages too. The others show only the place. */
const NEAR = 5

/** How long it says what a sticker was for. */
const TOLD_MS = 3500

const play = (name: SoundName) => void audio.playClip(sound(name))

/** The sticker under a finger. Pictures have empty corners, so it is the one whose middle is the nearest, and not the one on top. */
function stickerAt(x: number, y: number): HTMLElement | undefined {
  const there = new Set(document.elementsFromPoint(x, y).flatMap((e) => e.closest<HTMLElement>('[data-sticker]') ?? []))
  const off = (e: HTMLElement) => {
    const { left, top, width, height } = e.getBoundingClientRect()
    return Math.max(Math.abs(x - left - width / 2) / width, Math.abs(y - top - height / 2) / height)
  }
  return [...there].sort((a, b) => off(a) - off(b))[0]
}

interface Held {
  id: string
  pointer: number
  /** Where it was touched. */
  from: [number, number]
  /** From the finger to the middle of the sticker. */
  grip: [number, number]
  at: [number, number]
  moved: boolean
}

/** The album (spec §12): pages of places. New stickers wait at the side, and the child sticks each of them wherever they like. */
export function AlbumScreen({ kit, onBack }: { kit: Kit; onBack: () => void }) {
  const read = () => ({ stickers: kit.stickers, album: kit.child.album ?? [] })
  const [{ stickers, album }, setBook] = useState(read)
  const last = album.length - 1
  const [page, setPage] = useState(last)
  /** Where the next page can go. They stay the same until one is chosen. */
  const [choices, setChoices] = useState(() => nextPlaces(album, kit.child.worlds, Math.random))
  /** The last page is full, and the child chooses the next one. */
  const [choosing, setChoosing] = useState(() => isFull(stickers, last))
  const [party, setParty] = useState(false)
  /** In the air, under a finger. */
  const [lifted, setLifted] = useState<string>()
  /** Tapped at the side: the next tap on the page sticks it there. */
  const [picked, setPicked] = useState<string>()
  /** Shows what it was for. */
  const [told, setTold] = useState<string>()
  const [landed, setLanded] = useState<string>()
  const [given, setGiven] = useState<string>()
  const held = useRef<Held>(undefined)
  const sheet = useRef<HTMLDivElement>(null)
  const hand = useRef<HTMLDivElement>(null)

  const timers = useRef<number[]>([])
  const later = (ms: number, what: () => void) => void timers.current.push(window.setTimeout(what, ms))
  const stopWaiting = () => timers.current.forEach(clearTimeout)
  useEffect(() => stopWaiting, [])

  const carry = () => {
    if (hand.current && held.current) hand.current.style.translate = held.current.at.map((n) => `${n}px`).join(' ')
  }
  useLayoutEffect(carry, [lifted])

  function lift(e: PointerEvent<HTMLElement>) {
    if (held.current || choosing || (e.pointerType === 'mouse' && e.button !== 0)) return
    const element = stickerAt(e.clientX, e.clientY)
    const one = stickers.find((s) => s.id === element?.dataset.sticker)
    if (!element || !one) {
      if (picked) put(picked, e.clientX, e.clientY)
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    const box = element.getBoundingClientRect()
    const finger: [number, number] = [e.clientX, e.clientY]
    held.current = {
      id: one.id,
      pointer: e.pointerId,
      from: finger,
      // From the side it comes up right under the finger, in its real size.
      grip: one.at ? [box.left + box.width / 2 - e.clientX, box.top + box.height / 2 - e.clientY] : [0, 0],
      at: finger,
      moved: false,
    }
  }

  function move(e: PointerEvent) {
    const h = held.current
    if (h?.pointer !== e.pointerId) return
    h.at = [e.clientX + h.grip[0], e.clientY + h.grip[1]]
    if (!h.moved && Math.hypot(e.clientX - h.from[0], e.clientY - h.from[1]) > TAP) {
      h.moved = true
      setLifted(h.id)
      setPicked(undefined)
      setTold(undefined)
    }
    carry()
  }

  function drop(e: PointerEvent) {
    const h = held.current
    if (h?.pointer !== e.pointerId) return
    held.current = undefined
    setLifted(undefined)
    if (h.moved) return put(h.id, ...h.at)
    if (stickers.find((s) => s.id === h.id)?.at) {
      if (picked) return put(picked, e.clientX, e.clientY)
      play('tick')
      later(TOLD_MS, () => setTold((now) => (now === h.id ? undefined : now)))
      return setTold(told === h.id ? undefined : h.id)
    }
    play('tick')
    setPicked(picked === h.id ? undefined : h.id)
  }

  /** Sticks it where it was let go. Away from the page, a new one goes back to the side. */
  function put(id: string, clientX: number, clientY: number) {
    const box = sheet.current?.getBoundingClientRect()
    const one = kit.stickers.find((s) => s.id === id)
    if (!box || !one) return
    const [x, y] = [(clientX - box.left) / box.width, (clientY - box.top) / box.height]
    if (!one.at && Math.max(-x, x - 1, -y, y - 1) > 0.04) return
    const before = isFull(kit.stickers, last)
    stick(kit, id, inside(one.sticker, { page, x, y }))
    setBook(read())
    setLanded(id)
    setPicked(undefined)
    setTold(undefined)
    play('pop')
    if (before || !isFull(kit.stickers, last)) return
    later(500, () => {
      play('fanfare')
      setParty(true)
    })
    later(1900, () => setChoosing(true))
  }

  function give() {
    play('chime')
    setGiven(giveSticker(kit, 'parent').id)
    setBook(read())
  }

  function turn(to: number) {
    if (to === page) return
    setPage(to)
    setTold(undefined)
    setLanded(undefined)
    play('tick')
  }

  function go(place: PlaceId) {
    // Whoever is faster than the celebration must not be asked again on the new page.
    stopWaiting()
    openPage(kit, place)
    const book = read()
    setBook(book)
    setPage(book.album.length - 1)
    setChoices(nextPlaces(book.album, kit.child.worlds, Math.random))
    setChoosing(false)
    setParty(false)
    setLanded(undefined)
    play('whoosh')
  }

  const place = placeOf(album[page])
  const here = onPage(stickers, page)
  const fresh = waiting(stickers)
  const flying = stickers.find((s) => s.id === lifted)
  return (
    <main className="album-screen" onPointerDown={lift} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
      <button type="button" className="corner-button" aria-label="חזרה" onClick={onBack}>
        <BackIcon />
      </button>
      <div className="album-top">
        <ParentSticker onGive={give} />
      </div>
      <aside className="album-tray">
        <b>חדשות</b>
        {fresh.slice(0, TRAY).map((s, i) => (
          <div
            key={s.id}
            data-sticker={s.id}
            // The first one shows which way to pull, until something was stuck.
            className={`tray-sticker ${s.id === lifted ? 'away' : ''} ${s.id === picked ? 'picked' : ''} ${s.id === given ? 'given' : i || landed ? '' : 'nudge'}`}
          >
            <Sticker sticker={s.sticker} gold={isSpecial(s)} />
          </div>
        ))}
        {fresh.length > TRAY && <small>ועוד {fresh.length === TRAY + 1 ? 'אחת' : fresh.length - TRAY}</small>}
        {!fresh.length && <small>כאן מחכות מדבקות חדשות</small>}
      </aside>
      <div key={page} ref={sheet} className={`album-page ${picked ? 'asks' : ''}`}>
        <Sheet place={place.id} />
        {here.map((s) => (
          <Stuck key={s.id} award={s} movable className={`${s.id === lifted ? 'away' : ''} ${s.id === landed ? 'landed' : ''} ${s.id === told ? 'told' : ''}`}>
            {s.id === told && <span className={`stuck-why ${whySide(s)}`}>{REASONS[s.reason]}</span>}
          </Stuck>
        ))}
        {!stickers.length && (
          <p className="album-note">
            מדבקה מקבלים על משחק בלי טעויות, על ניצחון במירוץ ועל סט שכל המילים שלו כבר מוכרות. גם ההורים יכולים לתת. היא מחכה בצד, וגוררים אותה לאן שרוצים.
          </p>
        )}
      </div>
      <div className="album-foot">
        <Pages album={album} stickers={stickers} page={page} onTurn={turn}>
          {isFull(stickers, last) && !choosing && (
            <button type="button" className="album-thumb album-next" aria-label="לדף הבא" onClick={() => setChoosing(true)}>
              <PlusIcon />
            </button>
          )}
        </Pages>
        <p className="album-ask">
          <TipIcon />
          {here.length && isFull(stickers, page) ? 'שואלים: "מה קורה כאן?" ומספרים סיפור' : `שואלים: "${place.ask[here.length % place.ask.length]}"`}
        </p>
      </div>
      {flying && (
        <div ref={hand} className="album-hand" style={{ '--unit': `${(sheet.current?.clientWidth ?? 900) / 100}px`, '--width': widthOf(flying.sticker) } as CSSProperties}>
          <Sticker sticker={flying.sticker} gold={isSpecial(flying)} />
        </div>
      )}
      {choosing && (
        <>
          <div className="album-veil" onClick={() => setChoosing(false)} />
          <section className="album-choose">
            <h2>הדף מלא! לאן נוסעים עכשיו?</h2>
            <div>
              {choices.map((id) => (
                <button key={id} type="button" onClick={() => go(id)}>
                  <Sheet place={id} />
                  {placeOf(id).to}
                </button>
              ))}
            </div>
          </section>
        </>
      )}
      {party && <Confetti emoji={WORLDS[kit.child.worlds[0]].party} />}
    </main>
  )
}

const Sheet = ({ place }: { place: PlaceId }) => <img className="album-ground" src={pageUrl(place)} alt="" draggable={false} />

/** Where there is room for the words about a sticker, near the edges of the page too. */
const whySide = ({ at }: StickerAward): string => `${at!.y < 0.3 ? 'below' : ''} ${at!.x < 0.2 ? 'left' : at!.x > 0.8 ? 'right' : ''}`

/** A sticker in its place on a page. In the row of pages it can't be moved. */
function Stuck({ award, movable = false, className = '', children }: { award: StickerAward; movable?: boolean; className?: string; children?: ReactNode }) {
  const { sticker, at, id } = award
  return (
    <div
      data-sticker={movable ? id : undefined}
      className={`stuck ${className}`}
      style={{ left: `${at!.x * 100}%`, top: `${at!.y * 100}%`, '--width': widthOf(sticker) } as CSSProperties}
    >
      <Sticker sticker={sticker} gold={isSpecial(award)} />
      {children}
    </div>
  )
}

/** The pages in a row, to leaf back to what was stuck before. */
function Pages({
  album,
  stickers,
  page,
  onTurn,
  children,
}: {
  album: PlaceId[]
  stickers: StickerAward[]
  page: number
  onTurn: (page: number) => void
  children: ReactNode
}) {
  const open = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    open.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [page, album.length])
  return (
    <nav className="album-pages">
      {album.map((id, i) => (
        <button key={i} ref={i === page ? open : undefined} type="button" className="album-thumb" aria-label={`דף ${i + 1}: ${placeOf(id).name}`} aria-current={i === page} onClick={() => onTurn(i)}>
          <Sheet place={id} />
          {Math.abs(i - page) <= NEAR && onPage(stickers, i).map((s) => <Stuck key={s.id} award={s} />)}
        </button>
      ))}
      {children}
    </nav>
  )
}
