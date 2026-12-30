import React from 'react'
import { BookOpen, Clock, Feather } from 'lucide-react'
import { getFontById, getInkById } from '../constants/options'
import {
  formatChapterCount,
  getBookChapterCount,
  getBookPreviewText,
  getBookWordCount,
} from '../utils/bookStructure'
import {
  buildExcerpt,
  formatLastEdited,
  formatWordCount,
} from '../utils/text'

export function BookCard({ book, onOpen }) {
  const totalWords = getBookWordCount(book)
  const chapterCount = getBookChapterCount(book)
  const excerpt = buildExcerpt(getBookPreviewText(book))
  const ink = getInkById(book.inkId)
  const font = getFontById(book.fontId)
  const lastEdited = formatLastEdited(book.updatedAt)

  return (
    <button
      id={`book-card-${book.id}`}
      type="button"
      onClick={() => onOpen(book.id)}
      className="card-tactile group relative flex flex-col gap-3 p-4 sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
    >
      {/* Title + subtle ink nib swatch */}
      <div className="flex w-full items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-[1.2rem] font-semibold leading-snug text-ink group-hover:text-ink-deep">
            {book.title}
          </h2>
          <div className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-taupe">
            <BookOpen className="h-3.5 w-3.5 text-taupe-light" />
            <span className="tabular-nums">{formatChapterCount(chapterCount)}</span>
          </div>
        </div>
        <span
          aria-hidden="true"
          title={`Ink: ${ink.label}`}
          className="mt-1.5 inline-flex h-3 w-3 shrink-0 rounded-full ring-2 ring-border/80"
          style={{ backgroundColor: ink.hex }}
        />
      </div>

      {/* Genre tags */}
      {book.genres.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {book.genres.map((genre) => (
            <span
              key={genre}
              className="inline-flex items-center rounded-full border border-border bg-paper px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-taupe"
            >
              {genre}
            </span>
          ))}
        </div>
      )}

      {/* Preview excerpt */}
      {excerpt ? (
        <p
          className="line-clamp-3 w-full text-[14.5px] leading-relaxed text-ink/80"
          style={{
            fontFamily:
              font.id === 'lora' || font.id === 'merriweather'
                ? font.family
                : undefined,
          }}
        >
          {excerpt}
        </p>
      ) : (
        <p className="inline-flex items-center gap-1.5 text-[13.5px] italic text-taupe-light">
          <Feather className="h-3.5 w-3.5 shrink-0" />
          Blank page — tap to start writing
        </p>
      )}

      {/* Footer: timestamp + total rolled-up current word count only */}
      <div className="mt-0.5 flex w-full items-center justify-between border-t border-border/70 pt-2.5 text-xs text-taupe">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-taupe-light" />
          {lastEdited}
        </span>
        <span className="font-medium tabular-nums text-ink/85">
          {formatWordCount(totalWords)}
        </span>
      </div>
    </button>
  )
}
