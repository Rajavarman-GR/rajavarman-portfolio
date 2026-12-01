export default function Reveal({ children, className = '', as: Element = 'div', delay = 0, ...props }) {
  return <Element className={className} data-motion-entry={delay} {...props}>{children}</Element>
}
