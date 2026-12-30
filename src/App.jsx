import React, { useEffect, useMemo, useState } from 'react'
import { BookOpen, Feather, Plus } from 'lucide-react'
import {
  DEFAULT_FONT_ID,
  DEFAULT_INK_ID,
  DEFAULT_PAPER_ID,
  PRESET_GENRES,
} from './constants/options'
import {
  createChapter,
  createDefaultChapters,
  createSection,
  getChapterPresets,
  getSectionPresets,
  reorderList,
  resolveActivePointers,
} from './utils/bookStructure'
import {
  loadBooks,
  loadCustomGenres,
  saveBooks,
  saveCustomGenres,
} from './utils/storage'
import { countWords, generateId } from './utils/text'
import { GenreBar } from './components/GenreBar'
import { BookCard } from './components/BookCard'
import { BookModal } from './components/BookModal'
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal'
import { StructureItemModal } from './components/StructureItemModal'
import { TocDrawer } from './components/TocDrawer'
import { WritingCanvas } from './components/WritingCanvas'

export default function App() {
  const [books, setBooks] = useState(() => loadBooks())
  const [customGenres, setCustomGenres] = useState(() => loadCustomGenres())
  const [activeGenre, setActiveGenre] = useState('All')
  const [openBookId, setOpenBookId] = useState(null)
  const [tocOpen, setTocOpen] = useState(false)
  const [bookModal, setBookModal] = useState(null) // null | { mode: 'create' } | { mode: 'edit', bookId }
  const [structureModal, setStructureModal] = useState(null)
  // null | { type: 'add-chapter', bookId }
  //      | { type: 'rename-chapter', bookId, chapterId, initialTitle }
  //      | { type: 'add-section', bookId, chapterId }
  //      | { type: 'rename-section', bookId, chapterId, sectionId, initialTitle }
  const [confirmState, setConfirmState] = useState(null)
  // null | { kind: 'book', bookId, title }
  //      | { kind: 'chapter', bookId, chapterId, title, isOnly }
  //      | { kind: 'section', bookId, chapterId, sectionId, title, isOnly }

  // Persist books safely whenever they change
  useEffect(() => {
    saveBooks(books)
  }, [books])

  // Persist custom genres safely whenever they change
  useEffect(() => {
    saveCustomGenres(customGenres)
  }, [customGenres])

  // Dynamic Top Genre Bar: ONLY genres that currently have at least one book assigned
  const activeGenres = useMemo(() => {
    const used = new Set()
    for (const book of books) {
      for (const genre of book.genres) {
        if (genre && genre.trim()) {
          used.add(genre.trim())
        }
      }
    }

    const ordered = []
    for (const preset of PRESET_GENRES) {
      if (used.has(preset)) {
        ordered.push(preset)
        used.delete(preset)
      }
    }

    const remaining = Array.from(used).sort((a, b) => a.localeCompare(b))
    return [...ordered, ...remaining]
  }, [books])

  // Derive effective genre so deleting/editing the last book in a genre falls back to "All" cleanly
  const effectiveActiveGenre =
    activeGenre !== 'All' && !activeGenres.includes(activeGenre)
      ? 'All'
      : activeGenre

  const filteredBooks = useMemo(() => {
    const list =
      effectiveActiveGenre === 'All'
        ? books
        : books.filter((book) => book.genres.includes(effectiveActiveGenre))
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt)
  }, [books, effectiveActiveGenre])

  const openBook = useMemo(
    () => books.find((b) => b.id === openBookId) || null,
    [books, openBookId],
  )

  const { chapter: activeChapter, section: activeSection } = useMemo(
    () => resolveActivePointers(openBook),
    [openBook],
  )

  const editingBook = useMemo(
    () =>
      bookModal?.mode === 'edit'
        ? books.find((b) => b.id === bookModal.bookId) || null
        : null,
    [books, bookModal],
  )

  const handleAddCustomGenre = (genreName) => {
    setCustomGenres((prev) => {
      const exists = prev.some(
        (g) => g.toLowerCase() === genreName.toLowerCase(),
      )
      if (exists) return prev
      return [...prev, genreName]
    })
  }

  const handleSaveBookModal = ({ title, genres }) => {
    const now = Date.now()
    if (bookModal?.mode === 'edit' && bookModal.bookId) {
      setBooks((prev) =>
        prev.map((book) =>
          book.id === bookModal.bookId
            ? { ...book, title, genres, updatedAt: now }
            : book,
        ),
      )
    } else {
      const starterChapters = createDefaultChapters(now)
      const newBook = {
        id: generateId('book'),
        title,
        genres,
        chapters: starterChapters,
        activeChapterId: starterChapters[0].id,
        activeSectionId: starterChapters[0].sections[0].id,
        fontId: DEFAULT_FONT_ID,
        inkId: DEFAULT_INK_ID,
        paperId: DEFAULT_PAPER_ID,
        createdAt: now,
        updatedAt: now,
      }
      setBooks((prev) => [newBook, ...prev])
      if (activeGenre !== 'All' && !genres.includes(activeGenre)) {
        setActiveGenre('All')
      }
    }
    setBookModal(null)
  }

  const handleUpdateBookStyle = (bookId, patch) => {
    const now = Date.now()
    setBooks((prev) =>
      prev.map((book) =>
        book.id === bookId ? { ...book, ...patch, updatedAt: now } : book,
      ),
    )
  }

  const handleUpdateSectionContent = (bookId, chapterId, sectionId, content) => {
    const now = Date.now()
    const nextWordCount = countWords(content)
    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== bookId) return book
        return {
          ...book,
          updatedAt: now,
          chapters: book.chapters.map((ch) => {
            if (ch.id !== chapterId) return ch
            return {
              ...ch,
              sections: ch.sections.map((sec) =>
                sec.id === sectionId
                  ? { ...sec, content, wordCount: nextWordCount, updatedAt: now }
                  : sec,
              ),
            }
          }),
        }
      }),
    )
  }

  const handleSelectSection = (chapterId, sectionId) => {
    if (!openBook) return
    setBooks((prev) =>
      prev.map((book) =>
        book.id === openBook.id
          ? { ...book, activeChapterId: chapterId, activeSectionId: sectionId }
          : book,
      ),
    )
    setTocOpen(false)
  }

  const handleSaveStructureModal = (title) => {
    if (!structureModal) return
    const now = Date.now()

    if (structureModal.type === 'add-chapter') {
      const newChapter = createChapter({
        title,
        sections: [createSection({ title: 'Section 1', content: '', updatedAt: now })],
      })
      setBooks((prev) =>
        prev.map((book) =>
          book.id === structureModal.bookId
            ? {
                ...book,
                chapters: [...book.chapters, newChapter],
                activeChapterId: newChapter.id,
                activeSectionId: newChapter.sections[0].id,
                updatedAt: now,
              }
            : book,
        ),
      )
    } else if (structureModal.type === 'rename-chapter') {
      setBooks((prev) =>
        prev.map((book) =>
          book.id === structureModal.bookId
            ? {
                ...book,
                updatedAt: now,
                chapters: book.chapters.map((ch) =>
                  ch.id === structureModal.chapterId ? { ...ch, title } : ch,
                ),
              }
            : book,
        ),
      )
    } else if (structureModal.type === 'add-section') {
      const newSection = createSection({ title, content: '', updatedAt: now })
      setBooks((prev) =>
        prev.map((book) =>
          book.id === structureModal.bookId
            ? {
                ...book,
                activeChapterId: structureModal.chapterId,
                activeSectionId: newSection.id,
                updatedAt: now,
                chapters: book.chapters.map((ch) =>
                  ch.id === structureModal.chapterId
                    ? { ...ch, sections: [...ch.sections, newSection] }
                    : ch,
                ),
              }
            : book,
        ),
      )
    } else if (structureModal.type === 'rename-section') {
      setBooks((prev) =>
        prev.map((book) =>
          book.id === structureModal.bookId
            ? {
                ...book,
                updatedAt: now,
                chapters: book.chapters.map((ch) =>
                  ch.id === structureModal.chapterId
                    ? {
                        ...ch,
                        sections: ch.sections.map((sec) =>
                          sec.id === structureModal.sectionId
                            ? { ...sec, title, updatedAt: now }
                            : sec,
                        ),
                      }
                    : ch,
                ),
              }
            : book,
        ),
      )
    }

    setStructureModal(null)
  }

  const handleMoveChapter = (chapterId, direction) => {
    if (!openBook) return
    const now = Date.now()
    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== openBook.id) return book
        const idx = book.chapters.findIndex((c) => c.id === chapterId)
        const target = direction === 'up' ? idx - 1 : idx + 1
        const nextChapters = reorderList(book.chapters, idx, target)
        if (nextChapters === book.chapters) return book
        return { ...book, chapters: nextChapters, updatedAt: now }
      }),
    )
  }

  const handleMoveSection = (chapterId, sectionId, direction) => {
    if (!openBook) return
    const now = Date.now()
    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== openBook.id) return book
        return {
          ...book,
          updatedAt: now,
          chapters: book.chapters.map((ch) => {
            if (ch.id !== chapterId) return ch
            const idx = ch.sections.findIndex((s) => s.id === sectionId)
            const target = direction === 'up' ? idx - 1 : idx + 1
            const nextSections = reorderList(ch.sections, idx, target)
            if (nextSections === ch.sections) return ch
            return { ...ch, sections: nextSections }
          }),
        }
      }),
    )
  }

  const handleConfirmAction = () => {
    if (!confirmState) return
    const now = Date.now()

    if (confirmState.kind === 'book') {
      setBooks((prev) => prev.filter((book) => book.id !== confirmState.bookId))
      if (openBookId === confirmState.bookId) {
        setOpenBookId(null)
        setTocOpen(false)
      }
    } else if (confirmState.kind === 'chapter') {
      setBooks((prev) =>
        prev.map((book) => {
          if (book.id !== confirmState.bookId) return book
          if (confirmState.isOnly || book.chapters.length <= 1) {
            const resetChapters = createDefaultChapters(now)
            return {
              ...book,
              chapters: resetChapters,
              activeChapterId: resetChapters[0].id,
              activeSectionId: resetChapters[0].sections[0].id,
              updatedAt: now,
            }
          }
          const idx = book.chapters.findIndex(
            (c) => c.id === confirmState.chapterId,
          )
          const remaining = book.chapters.filter(
            (c) => c.id !== confirmState.chapterId,
          )
          const stillHasActive = remaining.some(
            (c) => c.id === book.activeChapterId,
          )
          const fallbackChapter = stillHasActive
            ? remaining.find((c) => c.id === book.activeChapterId)
            : remaining[Math.max(0, idx - 1)] || remaining[0]
          const fallbackSection = stillHasActive
            ? fallbackChapter.sections.find(
                (s) => s.id === book.activeSectionId,
              ) || fallbackChapter.sections[0]
            : fallbackChapter.sections[0]

          return {
            ...book,
            chapters: remaining,
            activeChapterId: fallbackChapter.id,
            activeSectionId: fallbackSection.id,
            updatedAt: now,
          }
        }),
      )
    } else if (confirmState.kind === 'section') {
      setBooks((prev) =>
        prev.map((book) => {
          if (book.id !== confirmState.bookId) return book
          let nextActiveSectionId = book.activeSectionId

          const nextChapters = book.chapters.map((ch) => {
            if (ch.id !== confirmState.chapterId) return ch
            if (confirmState.isOnly || ch.sections.length <= 1) {
              return {
                ...ch,
                sections: ch.sections.map((sec) =>
                  sec.id === confirmState.sectionId
                    ? { ...sec, content: '', wordCount: 0, updatedAt: now }
                    : sec,
                ),
              }
            }
            const idx = ch.sections.findIndex(
              (s) => s.id === confirmState.sectionId,
            )
            const remaining = ch.sections.filter(
              (s) => s.id !== confirmState.sectionId,
            )
            if (
              book.activeChapterId === ch.id &&
              book.activeSectionId === confirmState.sectionId
            ) {
              const fallback = remaining[Math.max(0, idx - 1)] || remaining[0]
              nextActiveSectionId = fallback.id
            }
            return { ...ch, sections: remaining }
          })

          return {
            ...book,
            chapters: nextChapters,
            activeSectionId: nextActiveSectionId,
            updatedAt: now,
          }
        }),
      )
    }

    setConfirmState(null)
  }

  // Compute props for StructureItemModal dynamically
  const structureModalProps = useMemo(() => {
    if (!structureModal || !openBook) return { isOpen: false }

    if (structureModal.type === 'add-chapter') {
      const presets = getChapterPresets(openBook.chapters)
      return {
        isOpen: true,
        heading: 'Add Chapter',
        subtitle: openBook.title,
        inputLabel: 'Chapter Title',
        placeholder: 'e.g., Chapter 2 or Epilogue',
        initialTitle: '',
        presets,
        saveLabel: 'Add Chapter',
      }
    }

    if (structureModal.type === 'rename-chapter') {
      return {
        isOpen: true,
        heading: 'Rename Chapter',
        subtitle: openBook.title,
        inputLabel: 'Chapter Title',
        placeholder: 'Enter chapter title',
        initialTitle: structureModal.initialTitle,
        presets: [],
        saveLabel: 'Save Name',
      }
    }

    if (structureModal.type === 'add-section') {
      const targetChapter = openBook.chapters.find(
        (c) => c.id === structureModal.chapterId,
      )
      const presets = getSectionPresets(targetChapter?.sections || [])
      return {
        isOpen: true,
        heading: 'Add Section',
        subtitle: targetChapter ? `Inside ${targetChapter.title}` : openBook.title,
        inputLabel: 'Section Title',
        placeholder: 'e.g., Section 2 or Scene 1',
        initialTitle: '',
        presets,
        saveLabel: 'Add Section',
      }
    }

    if (structureModal.type === 'rename-section') {
      const targetChapter = openBook.chapters.find(
        (c) => c.id === structureModal.chapterId,
      )
      return {
        isOpen: true,
        heading: 'Rename Section',
        subtitle: targetChapter ? `Inside ${targetChapter.title}` : openBook.title,
        inputLabel: 'Section Title',
        placeholder: 'Enter section title',
        initialTitle: structureModal.initialTitle,
        presets: [],
        saveLabel: 'Save Name',
      }
    }

    return { isOpen: false }
  }, [structureModal, openBook])

  // Compute props for ConfirmDeleteModal dynamically
  const confirmModalProps = useMemo(() => {
    if (!confirmState) return { isOpen: false }

    if (confirmState.kind === 'book') {
      return {
        isOpen: true,
        title: 'Delete this book?',
        itemName: confirmState.title,
        confirmLabel: 'Delete Book',
        cancelLabel: 'Keep Book',
        variant: 'danger',
      }
    }

    if (confirmState.kind === 'chapter') {
      if (confirmState.isOnly) {
        return {
          isOpen: true,
          title: 'Reset this chapter?',
          description: `Every book keeps at least one chapter. Confirming will reset "${confirmState.title}" to a blank "Chapter 1" with "Section 1".`,
          confirmLabel: 'Reset Chapter',
          cancelLabel: 'Cancel',
          variant: 'reset',
        }
      }
      return {
        isOpen: true,
        title: 'Delete this chapter?',
        description: `"${confirmState.title}" and all of its nested sections will be permanently removed from this book.`,
        confirmLabel: 'Delete Chapter',
        cancelLabel: 'Keep Chapter',
        variant: 'danger',
      }
    }

    if (confirmState.kind === 'section') {
      if (confirmState.isOnly) {
        return {
          isOpen: true,
          title: 'Clear this section?',
          description: `Every chapter keeps at least one section. Confirming will clear the text inside "${confirmState.title}".`,
          confirmLabel: 'Clear Content',
          cancelLabel: 'Cancel',
          variant: 'reset',
        }
      }
      return {
        isOpen: true,
        title: 'Delete this section?',
        itemName: confirmState.title,
        confirmLabel: 'Delete Section',
        cancelLabel: 'Keep Section',
        variant: 'danger',
      }
    }

    return { isOpen: false }
  }, [confirmState])

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-paper text-ink">
      {/* Shelf Header + Dynamic Genre Bar */}
      <header
        aria-hidden={Boolean(openBook)}
        className="pt-safe sticky top-0 z-20 border-b border-border/80 bg-paper/95 backdrop-blur-md"
      >
        <div className="mx-auto w-full max-w-2xl">
          <div className="flex items-center justify-between px-4 pb-2.5 pt-4">
            <div className="flex items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink-deep bg-ink text-paper shadow-tactile-ink"
              >
                <Feather className="h-4 w-4" />
              </div>
              <div>
                <h1 className="font-serif text-[1.4rem] font-semibold leading-none tracking-[-0.015em] text-ink">
                  Midchapter
                </h1>
                <p className="mt-1 text-[11px] font-medium tracking-wide text-taupe">
                  Stored privately on this device
                </p>
              </div>
            </div>

            <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium tabular-nums text-taupe">
              {books.length} {books.length === 1 ? 'book' : 'books'}
            </span>
          </div>

          {/* Dynamic Top Genre Bar */}
          <GenreBar
            genres={activeGenres}
            activeGenre={effectiveActiveGenre}
            onSelectGenre={setActiveGenre}
          />
        </div>
      </header>

      {/* Main Book Shelf */}
      <main
        aria-hidden={Boolean(openBook)}
        className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 pb-28 pt-4"
      >
        {filteredBooks.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onOpen={(id) => {
                  setOpenBookId(id)
                  setTocOpen(false)
                }}
              />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="my-auto flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-taupe shadow-tactile">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Your shelf is quiet
            </h2>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-taupe">
              Begin a new book, essay, or notebook page. Everything stays right here on your device.
            </p>
            <button
              id="empty-create-book-btn"
              type="button"
              onClick={() => setBookModal({ mode: 'create' })}
              className="btn-tactile-ink mt-6 px-5 py-3 text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Add New Book
            </button>
          </div>
        ) : (
          <div className="my-auto flex flex-col items-center justify-center py-16 text-center">
            <h2 className="font-serif text-lg font-semibold text-ink">
              No books in {effectiveActiveGenre}
            </h2>
            <p className="mt-1.5 max-w-xs text-sm text-taupe">
              Tap below to return to your full shelf.
            </p>
            <button
              id="empty-reset-genre-btn"
              type="button"
              onClick={() => setActiveGenre('All')}
              className="btn-tactile-paper mt-5 px-4 py-2.5 text-sm"
            >
              Show All Books
            </button>
          </div>
        )}
      </main>

      {/* Tactile 3D "+" Floating Action Button (Bottom Right on shelf view) */}
      {!openBook && (
        <div
          className="fixed bottom-0 right-0 z-30 flex justify-end p-5"
          style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))' }}
        >
          <button
            id="fab-add-book"
            type="button"
            onClick={() => setBookModal({ mode: 'create' })}
            aria-label="Add new book"
            className="fab-tactile h-14 w-14"
          >
            <Plus className="h-6 w-6 stroke-[2.5]" />
          </button>
        </div>
      )}

      {/* Full-Screen Pen & Paper Writing Canvas */}
      {openBook && (
        <WritingCanvas
          book={openBook}
          onBack={() => {
            setTocOpen(false)
            setOpenBookId(null)
          }}
          onOpenToc={() => setTocOpen(true)}
          onUpdateContent={handleUpdateSectionContent}
          onUpdateStyle={handleUpdateBookStyle}
          onRequestDeleteBook={() =>
            setConfirmState({
              kind: 'book',
              bookId: openBook.id,
              title: openBook.title,
            })
          }
        />
      )}

      {/* Table of Contents (TOC) Drawer */}
      <TocDrawer
        isOpen={Boolean(openBook && tocOpen)}
        book={openBook}
        activeChapterId={activeChapter?.id}
        activeSectionId={activeSection?.id}
        onClose={() => setTocOpen(false)}
        onSelectSection={handleSelectSection}
        onRequestAddChapter={() =>
          openBook && setStructureModal({ type: 'add-chapter', bookId: openBook.id })
        }
        onRequestAddSection={(chapterId) =>
          openBook &&
          setStructureModal({ type: 'add-section', bookId: openBook.id, chapterId })
        }
        onRequestRenameChapter={(chapter) =>
          openBook &&
          setStructureModal({
            type: 'rename-chapter',
            bookId: openBook.id,
            chapterId: chapter.id,
            initialTitle: chapter.title,
          })
        }
        onRequestRenameSection={(chapterId, section) =>
          openBook &&
          setStructureModal({
            type: 'rename-section',
            bookId: openBook.id,
            chapterId,
            sectionId: section.id,
            initialTitle: section.title,
          })
        }
        onMoveChapter={handleMoveChapter}
        onMoveSection={handleMoveSection}
        onRequestDeleteChapter={(chapter, isOnly) =>
          openBook &&
          setConfirmState({
            kind: 'chapter',
            bookId: openBook.id,
            chapterId: chapter.id,
            title: chapter.title,
            isOnly,
          })
        }
        onRequestDeleteSection={(chapterId, section, isOnly) =>
          openBook &&
          setConfirmState({
            kind: 'section',
            bookId: openBook.id,
            chapterId,
            sectionId: section.id,
            title: section.title,
            isOnly,
          })
        }
        onRequestEditBookDetails={() =>
          openBook && setBookModal({ mode: 'edit', bookId: openBook.id })
        }
      />

      {/* Add / Edit Book Bottom Sheet Modal */}
      <BookModal
        isOpen={Boolean(bookModal)}
        mode={bookModal?.mode === 'edit' ? 'edit' : 'create'}
        initialTitle={editingBook ? editingBook.title : ''}
        initialGenres={editingBook ? editingBook.genres : []}
        customGenres={customGenres}
        onClose={() => setBookModal(null)}
        onSave={handleSaveBookModal}
        onAddCustomGenre={handleAddCustomGenre}
      />

      {/* Add / Rename Chapter & Section Modal */}
      <StructureItemModal
        {...structureModalProps}
        onClose={() => setStructureModal(null)}
        onSave={handleSaveStructureModal}
      />

      {/* In-App Delete / Reset Confirmation Modal */}
      <ConfirmDeleteModal
        {...confirmModalProps}
        onCancel={() => setConfirmState(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  )
}
