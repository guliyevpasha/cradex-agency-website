/**
 * Renders article bodies - SIMPLIFIED VERSION
 * Manual rendering without PortableText library
 * @author Paşa Quliyev — Cradex Agency
 */
import Image from 'next/image'

interface ArticleBodyProps {
  content: string | any
}

export function ArticleBody({ content }: ArticleBodyProps) {
  // Handle empty content
  if (!content) {
    return (
      <div className="text-text-muted text-center py-8">
        <p>Məzmun mövcud deyil.</p>
      </div>
    )
  }

  // If content is a Portable Text array, extract text manually
  if (Array.isArray(content)) {
    return (
      <div className="article-body">
        {content.map((block: any, i: number) => {
          if (block._type !== 'block') return null
          
          const text = block.children?.map((child: any) => {
            const rawText = child.text || ''
            // Apply bold formatting
            if (child.marks?.includes('strong')) {
              return `**${rawText}**`
            }
            return rawText
          }).join('') || ''
          
          if (!text.trim()) return null
          
          // Render based on style
          if (block.style === 'h2') {
            return (
              <h2 key={i} className="text-2xl md:text-[1.85rem] font-extrabold text-text-primary mt-[2.2em] mb-[0.6em] leading-tight">
                {text.replace(/\*\*/g, '')}
              </h2>
            )
          }
          
          if (block.style === 'h3') {
            return (
              <h3 key={i} className="text-[1.2rem] md:text-[1.3rem] font-bold text-text-primary mt-[1.8em] mb-[0.6em] leading-snug">
                {text.replace(/\*\*/g, '')}
              </h3>
            )
          }
          
          // Parse bold text in paragraphs
          const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
          
          return (
            <p key={i} className="text-text-secondary text-[1.0625rem] md:text-[1.125rem] leading-[1.8] mt-[1.15em]">
              {parts.map((part: string, j: number) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                  return <strong key={j} className="font-bold text-text-primary">{part.slice(2, -2)}</strong>
                }
                return <span key={j}>{part}</span>
              })}
            </p>
          )
        })}
      </div>
    )
  }

  // Legacy: plain text string (fallback for old articles)
  if (typeof content === 'string' && content.trim()) {
    return (
      <div className="article-content">
        {content.split(/\n{2,}/).map((block, i) => {
          const trimmed = block.trim()
          if (!trimmed) return null

          if (trimmed.startsWith('## ')) {
            return (
              <h2 key={i} className="text-3xl font-bold text-text-primary mt-12 mb-5">
                {trimmed.slice(3)}
              </h2>
            )
          }

          if (trimmed.startsWith('### ')) {
            return (
              <h3 key={i} className="text-2xl font-bold text-text-primary mt-10 mb-4">
                {trimmed.slice(4)}
              </h3>
            )
          }

          return (
            <p key={i} className="text-text-secondary text-base leading-[1.75] mb-5">
              {trimmed}
            </p>
          )
        })}
      </div>
    )
  }

  return null
}
