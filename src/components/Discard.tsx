import { BottomSheet } from './BottomSheet'

/** Asked before unsaved typing is thrown away. */
export function Discard({ what, onKeep, onDiscard }: { what: string; onKeep: () => void; onDiscard: () => void }) {
  return (
    <BottomSheet title="Discard your changes?" onClose={onKeep}>
      <p className="flush">{what}</p>
      <button type="button" className="primary big" onClick={onKeep}>
        Keep editing
      </button>
      <button type="button" className="pill remove" onClick={onDiscard}>
        Discard changes
      </button>
    </BottomSheet>
  )
}
