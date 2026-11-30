import { useRef } from 'react'
import { Terminal, X } from 'lucide-react'
import SOCChallenge from './SOCChallenge'

export default function QuizPopup() {
  const dialogRef = useRef(null)

  const open = () => {
    if (dialogRef.current && !dialogRef.current.open) dialogRef.current.showModal()
  }

  return (
    <>
      <button type="button" className="quiz-launcher" onClick={open} aria-haspopup="dialog">
        <Terminal size={16} /> <span>Analyst quiz</span>
      </button>
      <dialog ref={dialogRef} className="quiz-dialog" aria-label="Think like an analyst quiz"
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
