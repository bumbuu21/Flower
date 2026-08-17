import type { MatchKind, Popup } from '../types'

interface Props {
  popups: Popup[]
  feedback: { text: string; tone: MatchKind | 'left'; key: number } | null
}

/** Floating "+555 ✨" numbers plus the big centre banner. */
export function ScorePopup({ popups, feedback }: Props) {
  return (
    <div className="fx" aria-live="polite">
      <div className="fx__popups">
        {popups.map((popup) => (
          <span
            key={popup.id}
            className={`popup popup--${popup.tone}`}
            style={{ ['--x' as string]: `${popup.offset}px` }}
          >
            {popup.text}
          </span>
        ))}
      </div>

      {feedback && (
        <div key={feedback.key} className={`banner banner--${feedback.tone}`}>
          {feedback.text}
        </div>
      )}
    </div>
  )
}
