const voices = {
  'I study how networks behave.': { how: 'sans', networks: 'mono', behave: 'serif' },
  'Cybersecurity student in Chennai.': { Cybersecurity: 'mono', in: 'sans', Chennai: 'serif' },
  'Every packet carries a story.': { packet: 'mono', story: 'serif' },
  'A boundary is a design decision.': { boundary: 'mono', decision: 'serif' },
  'Current projects': { Current: 'serif', projects: 'mono' },
  'Research areas': { Research: 'mono', areas: 'serif' },
  'Experience and education.': { Experience: 'mono', education: 'serif' },
  'Get in touch.': { in: 'sans', touch: 'serif' },
}

export default function MixedHeadline({ children, ...props }) {
  return <h2 {...props} className={Object.values(voices[children] ?? {}).includes('sans') ? 'mixed-headline mixed-sans-base' : 'mixed-headline'}>{children.split(/(\s+)/).map((word, index) => {
    const face = voices[children]?.[word.replace(/[.]$/, '')]
    if (!word.trim()) return word
    return <span key={index} data-heading-word className={face ? 'voice-' + face : undefined}>{word}</span>
  })}</h2>
}
