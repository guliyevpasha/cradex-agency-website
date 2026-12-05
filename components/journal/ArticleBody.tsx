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
      if (!value?.asset?._ref) return null
      
      const imageUrl = urlForImage(value).width(1200).quality(85).url()
      
      return (
        <figure className="my-8">
          <div className="relative aspect-video rounded-xl overflow-hidden">
            <Image
              src={imageUrl}
              alt={value.alt || 'Article image'}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
          {value.caption && (
            <figcaption className="mt-2 text-center text-sm text-text-muted italic">
              {value.caption}
            </figcaption>
          )}
        </figure>
      )
    },
  },
  block: {
    h2: ({ children }) => (
      <h2 className="text-2xl font-bold text-text-primary mt-10 mb-4">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-bold text-text-primary mt-8 mb-3">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-lg font-semibold text-text-primary mt-6 mb-2">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p className="text-text-secondary leading-relaxed mb-4">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-accent-primary pl-4 py-2 my-6 italic text-text-muted">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2 my-4 text-text-secondary">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2 my-4 text-text-secondary">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="ml-4">{children}</li>,
    number: ({ children }) => <li className="ml-4">{children}</li>,
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-text-primary">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ children, value }) => {
      const target = value?.href?.startsWith('http') ? '_blank' : undefined
      return (
        <a
          href={value?.href}
          target={target}
          rel={target === '_blank' ? 'noopener noreferrer' : undefined}
          className="text-accent-primary hover:underline"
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
    return (
      <div className="article-content prose prose-invert max-w-none">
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
              <h2 key={i} className="text-2xl font-bold text-text-primary mt-10 mb-4">
                {trimmed.slice(3)}
              </h2>
            )
          }

          if (trimmed.startsWith('### ')) {
            return (
              <h3 key={i} className="text-xl font-bold text-text-primary mt-8 mb-3">
                {trimmed.slice(4)}
              </h3>
            )
          }

          return (
            <p key={i} className="text-text-secondary leading-relaxed mb-4">
              {trimmed}
            </p>
          )
        })}
      </div>
    )
  }

  return null
}
