/**
 * Renders article bodies with full Portable Text support including images.
 * Uses @portabletext/react for proper rendering of Sanity content.
 * @author Paşa Quliyev — Cradex Agency
 */
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import Image from 'next/image'
import { urlForImage } from '@/sanity/lib/image'

interface ArticleBodyProps {
  content: string | any // Can be plain text (legacy) or Portable Text array
}

// Custom components for Portable Text rendering
const components: PortableTextComponents = {
  types: {
    image: ({ value }: any) => {
      if (!value?.asset) return null
      
      try {
        const imageUrl = urlForImage(value).width(1200).quality(85).url()
        
        return (
          <figure className="my-8">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black/5">
              <Image
                src={imageUrl}
                alt={value.alt || value.caption || 'Article image'}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 768px"
              />
            </div>
            {value.caption && (
              <figcaption className="mt-3 text-center text-sm text-text-muted italic">
                {value.caption}
              </figcaption>
            )}
          </figure>
        )
      } catch (error) {
        console.error('[ArticleBody] Image rendering error:', error, value)
        return null
      }
    },
  },
  block: {
    h2: ({ children }) => (
      <h2 className="mt-[2.2em] mb-[0.6em] text-text-primary text-2xl md:text-[1.85rem] font-extrabold leading-tight tracking-tight">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-[1.8em] mb-[0.6em] text-text-primary text-[1.2rem] md:text-[1.3rem] font-bold leading-snug">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="mt-[1.5em] mb-[0.5em] text-text-primary text-lg font-semibold">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p className="text-text-secondary text-[1.0625rem] md:text-[1.125rem] leading-[1.8] mt-[1.15em]">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-[3px] border-accent-primary pl-[1.1em] py-[0.2em] mt-[1.15em] italic text-text-primary">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc pl-[1.4em] mt-[1.15em] text-text-secondary text-[1.0625rem] md:text-[1.125rem] leading-[1.8]">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal pl-[1.4em] mt-[1.15em] text-text-secondary text-[1.0625rem] md:text-[1.125rem] leading-[1.8]">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="mt-[0.45em]">{children}</li>,
    number: ({ children }) => <li className="mt-[0.45em]">{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-bold text-text-primary">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ children, value }) => {
      const target = value?.href?.startsWith('http') ? '_blank' : undefined
      return (
        <a
          href={value?.href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          className="text-accent-ink underline underline-offset-[3px]"
        >
          {children}
        </a>
      )
    },
  },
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

  // If content is a Portable Text array, render it properly
  if (Array.isArray(content)) {
    try {
      return (
        <div className="article-body">
          <PortableText value={content} components={components} />
        </div>
      )
    } catch (error) {
      console.error('[ArticleBody] PortableText render error:', error)
      // Fallback to plain text if PortableText fails
      return (
        <div className="article-body">
          {content.map((block: any, i: number) => {
            if (block._type !== 'block') return null
            const text = block.children?.map((c: any) => c.text).join('') || ''
            if (!text.trim()) return null
            
            if (block.style === 'h2') {
              return <h2 key={i}>{text}</h2>
            }
            if (block.style === 'h3') {
              return <h3 key={i}>{text}</h3>
            }
            return <p key={i}>{text}</p>
          })}
        </div>
      )
    }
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
