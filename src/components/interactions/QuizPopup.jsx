import { useEffect, useRef } from 'react'
import { Terminal, X } from 'lucide-react'
import SOCChallenge from './SOCChallenge'

const SEEN_KEY = 'soc-quiz-seen'

/** Opens once per browser session; the floating button reopens it at any time. */
export default function QuizPopup() {
  const dialogRef = useRef(null)

  const open = () => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal()
  }

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return undefined
    } catch { /* storage blocked: still show the quiz */ }
    const timer = setTimeout(open, 900)
    return () => clearTimeout(timer)
  }, [])

  const remember = () => {
    try { sessionStorage.setItem(SEEN_KEY, '1') } catch { /* ignore */ }
  }

  return (
    <>
      <button type="button" className="quiz-launcher" onClick={open} aria-haspopup="dialog">
        <Terminal size={16} /> <span>Analyst quiz</span>
      </button>
      <dialog ref={dialogRef} className="quiz-dialog" onClose={remember} aria-label="Think like an analyst quiz"
        onClick={(event) => { if (event.target === dialogRef.current) dialogRef.current.close() }}>
        <div className="quiz-dialog-bar">
          <p>Think like an analyst</p>
          <button type="button" onClick={() => dialogRef.current.close()} aria-label="Close quiz">Skip <X size={16} /></button>
        </div>
        <SOCChallenge />
      </dialog>
    </>
  )
}
