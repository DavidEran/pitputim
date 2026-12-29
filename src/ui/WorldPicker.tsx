import type { WorldId } from '../db/types'
import { WORLD_IDS, WORLDS, WorldRacer } from '../theme/worlds'
import { CheckIcon } from './icons'

/** What a child is into: one world or more. */
export function WorldPicker({ worlds, onChange }: { worlds: WorldId[]; onChange: (worlds: WorldId[]) => void }) {
  return (
    <div className="world-picker" role="group" aria-label="מה אוהבים?">
      {WORLD_IDS.map((id) => {
        const on = worlds.includes(id)
        return (
          <button
            key={id}
            type="button"
            className={`world-choice ${on ? 'on' : ''}`}
            aria-pressed={on}
            onClick={() => onChange(on ? worlds.filter((w) => w !== id) : [...worlds, id])}
          >
            <WorldRacer world={id} paint="green" />
            <b>{WORLDS[id].name}</b>
            {on && (
              <span className="tile-check">
                <CheckIcon />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
