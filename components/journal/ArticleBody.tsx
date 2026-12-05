/**
 * Renders article bodies with full Portable Text support including images.
 * Uses @portabletext/react for proper rendering of Sanity content.
 * @author Paşa Quliyev — Cradex Agency
 */
'use client'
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
      <h2 className="text-3xl font-bold text-text-primary mt-12 mb-5 leading-tight">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-2xl font-bold text-text-primary mt-10 mb-4 leading-tight">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-xl font-semibold text-text-primary mt-8 mb-3">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p className="text-text-secondary text-base leading-[1.75] mb-5">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-accent-primary bg-accent-primary/5 pl-6 pr-4 py-4 my-6 italic text-text-muted rounded-r-lg">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-outside ml-6 space-y-2 my-5 text-text-secondary">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-outside ml-6 space-y-2 my-5 text-text-secondary">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-relaxed">{children}</li>,
    number: ({ children }) => <li className="leading-relaxed">{children}</li>,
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
          className="text-accent-primary hover:underline font-medium"
        >
          {children}
        </a>
      )
    },
  },
}

export function ArticleBody({ content }: ArticleBodyProps) {
  // Client-side debug
  console.log('[ArticleBody] Content type:', Array.isArray(content) ? `Array(${content.length})` : typeof content)
  console.log('[ArticleBody] Content sample:', Array.isArray(content) ? content[0] : content?.substring?.(0, 100))
  
  // Handle empty content
  if (!content) {
    console.log('[ArticleBody] No content provided')
    return (
      <div className="text-text-muted text-center py-8">
        <p>Məzmun mövcud deyil.</p>
      </div>
    )
  }

  // If content is a Portable Text array, render it properly
  if (Array.isArray(content)) {
    return (
      <div className="article-content max-w-none">
        <PortableText value={content} components={components} />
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
