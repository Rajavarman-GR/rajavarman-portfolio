import { useState } from 'react'
import { ArrowRight, RotateCcw, ShieldCheck, Terminal } from 'lucide-react'

const questions = [
  {
    label: 'TRAFFIC ANALYSIS',
    prompt: 'A single internal host suddenly sends 1,500 requests per second to a service. Which signal should an analyst inspect first?',
    choices: [
      'A sharp per-source request-rate spike',
      'A change in the desktop wallpaper',
      'A lower monitor brightness setting',
    ],
    answer: 0,
    explanation: 'A sudden request-rate spike from one source is a useful flood indicator. Validate it against baseline traffic and service impact before deciding on a response.',
  },
  {
    label: 'LAN INVESTIGATION',
    prompt: 'During a packet review, one IP address appears to be associated with two different MAC addresses. What should you investigate?',
    choices: [
      'A routine browser update',
      'An ARP spoofing or address-conflict condition',
      'A certificate renewal reminder',
    ],
    answer: 1,
    explanation: 'Conflicting IP-to-MAC observations can indicate ARP spoofing, but legitimate failover or duplicate addressing should also be ruled out.',
  },
  {
    label: 'OT NETWORK DEFENCE',
    prompt: 'An unfamiliar MAC address starts claiming the configured OT gateway IP. Which event best describes this observation?',
    choices: [
      'A successful software patch',
      'A normal DNS cache refresh',
      'A potential rogue-gateway indicator',
    ],
    answer: 2,
    explanation: 'An unexpected device claiming the gateway identity is a rogue-gateway indicator. Compare it with a trusted baseline and verify the network change.',
  },
]

export default function SOCChallenge() {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [complete, setComplete] = useState(false)

  const question = questions[questionIndex]
  const isCorrect = selected === question?.answer

  const choose = (choiceIndex) => {
    if (selected !== null) return
    setSelected(choiceIndex)
    if (choiceIndex === question.answer) setScore((current) => current + 1)
  }

  const next = () => {
    if (questionIndex === questions.length - 1) {
      setComplete(true)
      return
    }
    setQuestionIndex((current) => current + 1)
    setSelected(null)
  }

  const reset = () => {
    setQuestionIndex(0)
    setSelected(null)
    setScore(0)
    setComplete(false)
  }

  return (
    <section className="soc-challenge" aria-labelledby="soc-challenge-title">
      <div className="soc-challenge-topline">
        <span className="soc-challenge-icon"><Terminal size={17} /></span>
        <span>INTERACTIVE FIELD EXERCISE / 03 SIGNALS</span>
        <span className="soc-live-label"><span /> TRAINING MODE</span>
      </div>

      {complete ? (
        <div className="soc-challenge-result">
          <ShieldCheck size={30} className="text-accent" />
          <p className="eyebrow">Exercise complete</p>
          <h3 id="soc-challenge-title">{score} / {questions.length} signals identified.</h3>
          <p className="soc-challenge-copy">Good investigation starts with observing the signal, validating the evidence and then choosing a proportionate response.</p>
          <button type="button" className="button-primary mt-6" onClick={reset}>
            <RotateCcw size={15} /> Run the exercise again
          </button>
        </div>
      ) : (
        <div className="soc-challenge-body">
          <div className="soc-challenge-heading-row">
            <div>
              <p className="eyebrow">{question.label}</p>
              <h3 id="soc-challenge-title">Can you spot the signal?</h3>
            </div>
            <span className="soc-question-count">0{questionIndex + 1} / 0{questions.length}</span>
          </div>
          <p className="soc-challenge-prompt">{question.prompt}</p>
          <div className="soc-challenge-options">
            {question.choices.map((choice, index) => {
              const correctChoice = selected !== null && index === question.answer
              const wrongChoice = selected === index && !isCorrect
              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() => choose(index)}
                  disabled={selected !== null}
                  className={`soc-choice ${correctChoice ? 'is-correct' : ''} ${wrongChoice ? 'is-wrong' : ''}`}
                >
                  <span className="soc-choice-index">0{index + 1}</span>
                  <span>{choice}</span>
                </button>
              )
            })}
          </div>
          {selected !== null && (
            <div className="soc-feedback" aria-live="polite">
              <strong>{isCorrect ? 'Correct signal.' : 'Not quite — review the evidence.'}</strong>
              <p>{question.explanation}</p>
              <button type="button" className="button-primary mt-4" onClick={next}>
                {questionIndex === questions.length - 1 ? 'See my result' : 'Next signal'}
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
