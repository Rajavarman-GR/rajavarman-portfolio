import { useState } from 'react'
import { Link } from 'react-router'
const topics = {
  whoami: [
    'Rajavarman G.R. · Cybersecurity engineering student in Chennai',
    '/about',
  ],
  about: ['Personal background', '/about'],
  skills: ['Technical capabilities', '/about'],
  projects: ['Selected engineering work', '/projects'],
  experience: ['Professional journey', '/experience'],
  research: ['Research & Lab', '/research'],
  resume: ['Download résumé', '/resume.pdf'],
  contact: ['Contact information', '/contact'],
}
export default function LocalConsole() {
  const [input, setInput] = useState(''),
    [output, setOutput] = useState('')
  const result = Object.hasOwn(topics, output) ? topics[output] : null
  return (
    <details className="folio-panel">
      <summary>Portfolio command console</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const command = input.trim().toLowerCase()
          setOutput(command === 'clear' ? '' : command)
          setInput('')
        }}
      >
        <label>
          Local command
          <input
            className="packet-row"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="help"
            maxLength={80}
          />
        </label>
        <button className="button-secondary">Run</button>
      </form>
      <div role="status">
        {result ? (
          output === 'resume' ? (
            <a href={result[1]} download>
              {result[0]}
            </a>
          ) : (
            <Link to={result[1]}>{result[0]}</Link>
          )
        ) : output === 'help' ? (
          'Available commands: help, ' +
          Object.keys(topics).join(', ') +
          ', clear'
        ) : output ? (
          'Unknown command. Enter help to list commands.'
        ) : (
          ''
        )}
      </div>
    </details>
  )
}
