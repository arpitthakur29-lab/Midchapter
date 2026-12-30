import React, { useEffect, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronRight,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import {
  getBookWordCount,
  getChapterWordCount,
  getSectionWordCount,
} from '../utils/bookStructure'
import { formatWordCount } from '../utils/text'

export function TocDrawer({
  isOpen,
  book,
  activeChapterId,
  activeSectionId,
  onClose,
  onSelectSection,
  onRequestAddChapter,
  onRequestAddSection,
  onRequestRenameChapter,
  onRequestRenameSection,
  onMoveChapter,
  onMoveSection,
  onRequestDeleteChapter,
  onRequestDeleteSection,
  onRequestEditBookDetails,
}) {
  // Track which chapter IDs are collapsed (default: all expanded so nested structure is immediately clear)
  const [collapsedMap, setCollapsedMap] = useState({})

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !book) return null

  const bookTotalWords = getBookWordCount(book)

  const toggleChapter = (chapterId) => {
    setCollapsedMap((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }))
  }

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Table of Contents"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close Table of Contents"
        onClick={onClose}
        className="fixed inset-0 animate-fade-in bg-ink/40 backdrop-blur-[2px]"
      />

      {/* Slide-over drawer */}
      <aside className="relative z-10 flex h-full w-[88vw] max-w-[380px] flex-col border-r border-border bg-paper shadow-2xl">
        {/* Drawer Header */}
        <div className="pt-safe shrink-0 border-b border-border/80 bg-paper px-4 pb-3.5 pt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-taupe">
                <BookOpen className="h-3.5 w-3.5" />
                Table of Contents
              </div>
              <button
                id="toc-edit-book-btn"
                type="button"
                onClick={onRequestEditBookDetails}
                className="group mt-1 flex max-w-full items-center gap-1.5 text-left"
                title="Edit book title and genres"
              >
                <h2 className="truncate font-serif text-lg font-semibold leading-snug text-ink group-hover:underline">
                  {book.title}
                </h2>
                <Pencil className="h-3.5 w-3.5 shrink-0 text-taupe-light opacity-70 group-hover:opacity-100" />
              </button>
              <div className="mt-1 flex items-center gap-2 text-xs text-taupe">
                <span
                  id="toc-book-word-count"
                  className="font-semibold tabular-nums text-ink"
                >
                  {formatWordCount(bookTotalWords)}
                </span>
                <span aria-hidden="true" className="text-border-deep">
                  ·
                </span>
                <span className="tabular-nums">
                  {book.chapters.length}{' '}
                  {book.chapters.length === 1 ? 'chapter' : 'chapters'}
                </span>
              </div>
            </div>

            <button
              id="toc-close-btn"
              type="button"
              onClick={onClose}
              aria-label="Close Table of Contents"
              className="btn-tactile-paper h-9 w-9 shrink-0 rounded-full p-0"
            >
              <X className="h-4 w-4 text-taupe" />
            </button>
          </div>

          <button
            id="toc-add-chapter-btn"
            type="button"
            onClick={onRequestAddChapter}
            className="btn-tactile-ink mt-3.5 w-full py-2.5 text-sm"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Add Chapter
          </button>
        </div>

        {/* Chapters & Nested Sections List */}
        <div className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3.5 pb-10">
          {book.chapters.map((chapter, chIdx) => {
            const isExpanded = !collapsedMap[chapter.id]
            const chapterWords = getChapterWordCount(chapter)
            const isOnlyChapter = book.chapters.length <= 1
            const isActiveChapter = chapter.id === activeChapterId

            return (
              <div
                key={chapter.id}
                className={`overflow-hidden rounded-2xl border bg-surface transition-colors ${
                  isActiveChapter ? 'border-border-deep' : 'border-border'
                }`}
                style={{ boxShadow: '0 2px 0 #e5ddd1' }}
              >
                {/* Chapter Row */}
                <div className="flex items-center gap-1 px-2 py-2.5">
                  <button
                    id={`toc-chapter-toggle-${chapter.id}`}
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    aria-expanded={isExpanded}
                    aria-label={
                      isExpanded
                        ? `Collapse ${chapter.title}`
                        : `Expand ${chapter.title}`
                    }
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-taupe hover:bg-cream-hover hover:text-ink"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleChapter(chapter.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate font-serif text-[14.5px] font-semibold leading-snug text-ink">
                      {chapter.title}
                    </div>
                    <div className="text-[11px] tabular-nums text-taupe">
                      {formatWordCount(chapterWords)}
                    </div>
                  </button>

                  {/* Tactile "+" button to add nested section inside this chapter */}
                  <button
                    id={`toc-add-section-${chapter.id}`}
                    type="button"
                    onClick={() => {
                      if (collapsedMap[chapter.id]) {
                        setCollapsedMap((prev) => ({
                          ...prev,
                          [chapter.id]: false,
                        }))
                      }
                      onRequestAddSection(chapter.id)
                    }}
                    title={`Add section to ${chapter.title}`}
                    aria-label={`Add section to ${chapter.title}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-ink-deep bg-ink text-paper shadow-tactile-sm transition-transform active:translate-y-[1px]"
                    style={{ boxShadow: '0 2px 0 #141210' }}
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Chapter Action Strip */}
                <div className="flex items-center justify-between border-t border-border/60 bg-paper/60 px-2.5 py-1.5">
                  <div className="flex items-center gap-0.5">
                    <button
                      id={`toc-chapter-up-${chapter.id}`}
                      type="button"
                      disabled={chIdx === 0}
                      onClick={() => onMoveChapter(chapter.id, 'up')}
                      aria-label={`Move ${chapter.title} up`}
                      title="Move up"
                      className="rounded-md p-1 text-taupe hover:bg-cream-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      id={`toc-chapter-down-${chapter.id}`}
                      type="button"
                      disabled={chIdx === book.chapters.length - 1}
                      onClick={() => onMoveChapter(chapter.id, 'down')}
                      aria-label={`Move ${chapter.title} down`}
                      title="Move down"
                      className="rounded-md p-1 text-taupe hover:bg-cream-hover hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      id={`toc-chapter-rename-${chapter.id}`}
                      type="button"
                      onClick={() => onRequestRenameChapter(chapter)}
                      aria-label={`Rename ${chapter.title}`}
                      title="Rename chapter"
                      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-taupe hover:bg-cream-hover hover:text-ink"
                    >
                      <Pencil className="h-3 w-3" />
                      Rename
                    </button>
                    <button
                      id={`toc-chapter-delete-${chapter.id}`}
                      type="button"
                      onClick={() => onRequestDeleteChapter(chapter, isOnlyChapter)}
                      aria-label={
                        isOnlyChapter
                          ? `Reset ${chapter.title}`
                          : `Delete ${chapter.title}`
                      }
                      title={isOnlyChapter ? 'Reset chapter' : 'Delete chapter'}
                      className="rounded-md p-1 text-taupe hover:bg-crimson/10 hover:text-crimson"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Nested Sections */}
                {isExpanded && (
                  <div className="divide-y divide-border/50 border-t border-border/70 bg-paper-sheet/70">
                    {chapter.sections.map((section, secIdx) => {
                      const isActive =
                        chapter.id === activeChapterId &&
                        section.id === activeSectionId
                      const secWords = getSectionWordCount(section)
                      const isOnlySection = chapter.sections.length <= 1

                      return (
                        <div
                          key={section.id}
                          className={`group flex flex-col gap-1 px-2.5 py-2 pl-6 transition-colors ${
                            isActive
                              ? 'bg-ink/[0.06] ring-inset'
                              : 'hover:bg-cream-hover/60'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <button
                              id={`toc-section-select-${section.id}`}
                              type="button"
                              onClick={() => onSelectSection(chapter.id, section.id)}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            >
                              <FileText
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isActive ? 'text-ink' : 'text-taupe-light'
                                }`}
                              />
                              <span
                                className={`min-w-0 flex-1 truncate text-[13.5px] leading-snug ${
                                  isActive
                                    ? 'font-semibold text-ink'
                                    : 'font-medium text-ink/80'
                                }`}
                              >
                                {section.title}
                              </span>
                              <span
                                className={`shrink-0 text-[11px] tabular-nums ${
                                  isActive ? 'font-medium text-ink/80' : 'text-taupe'
                                }`}
                              >
                                {secWords.toLocaleString()}
                              </span>
                            </button>
                          </div>

                          {/* Compact section controls */}
                          <div className="flex items-center justify-between pl-5 pt-0.5">
                            <div className="flex items-center gap-0.5">
                              <button
                                id={`toc-section-up-${section.id}`}
                                type="button"
                                disabled={secIdx === 0}
                                onClick={() =>
                                  onMoveSection(chapter.id, section.id, 'up')
                                }
                                aria-label={`Move ${section.title} up`}
                                title="Move section up"
                                className="rounded p-0.5 text-taupe-light hover:bg-surface hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                id={`toc-section-down-${section.id}`}
                                type="button"
                                disabled={secIdx === chapter.sections.length - 1}
                                onClick={() =>
                                  onMoveSection(chapter.id, section.id, 'down')
                                }
                                aria-label={`Move ${section.title} down`}
                                title="Move section down"
                                className="rounded p-0.5 text-taupe-light hover:bg-surface hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                id={`toc-section-rename-${section.id}`}
                                type="button"
                                onClick={() =>
                                  onRequestRenameSection(chapter.id, section)
                                }
                                aria-label={`Rename ${section.title}`}
                                title="Rename section"
                                className="rounded p-0.5 text-taupe-light hover:bg-surface hover:text-ink"
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                              <button
                                id={`toc-section-delete-${section.id}`}
                                type="button"
                                onClick={() =>
                                  onRequestDeleteSection(
                                    chapter.id,
                                    section,
                                    isOnlySection,
                                  )
                                }
                                aria-label={
                                  isOnlySection
                                    ? `Reset ${section.title}`
                                    : `Delete ${section.title}`
                                }
                                title={
                                  isOnlySection
                                    ? 'Clear section (last remaining)'
                                    : 'Delete section'
                                }
                                className="rounded p-0.5 text-taupe-light hover:bg-crimson/10 hover:text-crimson"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </aside>
    </div>
  )
}
