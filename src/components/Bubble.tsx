import { useEffect, useState } from 'react'

/** Gelembung bicara dengan efek ketik. */
export function Bubble({ text, className = '' }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(text)
      return
    }
    let i = 0
    setShown('')
    const id = window.setInterval(() => {
      i += 2
      setShown(text.slice(0, i))
      if (i >= text.length) window.clearInterval(id)
    }, 18)
    return () => window.clearInterval(id)
  }, [text])
  return (
    <div className={`bubble ${className}`} key={text} aria-live="polite">
      <span className="sr">{text}</span>
      <span aria-hidden="true">{shown}</span>
    </div>
  )
}
