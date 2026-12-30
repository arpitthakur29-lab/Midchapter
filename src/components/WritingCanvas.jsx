import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  List,
  Trash2,
} from 'lucide-react'
import {
  INK_COLORS,
  PAPER_STYLES,
  WRITING_FONTS,
  getFontById,
  getInkById,
  getPaperById,
} from '../constants/options'
import { getSectionWordCount, resolveActivePointers } from '../utils/bookStructure'
import { formatWordCount } from '../utils/text'

const CANVAS_PAD_TOP = 24

export function WritingCanvas({
  book,
  onBack,
  onOpenToc,
  onUpdateContent,
  onUpdateStyle,
  onRequestDeleteBook,
}) {
  const [activePanel, setActivePanel] = useState(null) // 'font' | 'ink' | 'paper' | null
  const [saveState, setSaveState] = useState('saved') // 'saved' | 'saving'
  const saveTimerRef = useRef(null)
  const textareaRef = useRef(null)

  const { chapter: activeChapter, section: activeSection } = resolveActivePointers(book)
  const currentFont = getFontById(book.fontId)
  const currentInk = getInkById(book.inkId)
  const currentPaper = getPaperById(book.paperId)
  const sectionWordCount = getSectionWordCount(activeSection)

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && activePanel) {
        setActivePanel(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activePanel])

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current)
      }
    }
  }, [])

  const triggerSavedPulse = () => {
    setSaveState('saving')
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
    }
    saveTimerRef.current = setTimeout(() => {
      setSaveState('saved')
    }, 350)
  }

  const handleContentChange = (event) => {
    if (!activeChapter || !activeSection) return
    onUpdateContent(book.id, activeChapter.id, activeSection.id, event.target.value)
    triggerSavedPulse()
  }

  const handleSelectFont = (fontId) => {
    onUpdateStyle(book.id, { fontId })
    triggerSavedPulse()
  }

  const handleSelectInk = (inkId) => {
    onUpdateStyle(book.id, { inkId })
    triggerSavedPulse()
  }

  const handleSelectPaper = (paperId) => {
    onUpdateStyle(book.id, { paperId })
    triggerSavedPulse()
  }

  const togglePanel = (panel) => {
    setActivePanel((prev) => (prev === panel ? null : panel))
  }

  const paperSurfaceClass =
    currentPaper.id === 'ruled'
      ? 'paper-surface-ruled'
      : currentPaper.id === 'dotted'
        ? 'paper-surface-dotted'
        : 'paper-surface-plain'

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-paper">
      {/* Top Writing Header */}
      <header className="pt-safe shrink-0 border-b border-border/80 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2 px-3 py-2.5 sm:px-4">
          <button
            id="canvas-back-btn"
            type="button"
            onClick={onBack}
            aria-label="Back to bookshelf"
            className="btn-tactile-paper h-10 w-10 shrink-0 rounded-xl p-0"
          >
            <ArrowLeft className="h-4 w-4 text-ink" />
          </button>

          <button
            id="canvas-toc-btn"
            type="button"
            onClick={onOpenToc}
            aria-label="Open Table of Contents"
            title="Table of Contents"
            className="btn-tactile-paper h-10 w-10 shrink-0 rounded-xl p-0"
          >
            <List className="h-4 w-4 text-ink" />
          </button>

          {/* Breadcrumb (Chapter > Section) + Active Section Live Word Count */}
          <button
            id="canvas-breadcrumb-btn"
            type="button"
            onClick={onOpenToc}
            className="group min-w-0 flex-1 rounded-xl px-2 py-1 text-left transition-colors hover:bg-cream-hover/70"
            title="Open Table of Contents"
          >
            <div className="flex min-w-0 items-center gap-1 font-serif text-[14.5px] font-semibold leading-tight text-ink sm:text-[15.5px]">
              <span className="truncate max-w-[46%] text-ink/75 group-hover:text-ink">
                {activeChapter?.title || 'Chapter 1'}
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-taupe-light" />
              <span className="truncate flex-1 text-ink">
                {activeSection?.title || 'Section 1'}
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-taupe">
              <span
                id="canvas-word-count"
                className="font-medium tabular-nums text-ink/80"
              >
                {formatWordCount(sectionWordCount)}
              </span>
              <span aria-hidden="true" className="text-border-deep">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[11px]">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    saveState === 'saving' ? 'bg-taupe-light' : 'bg-[#4E7A5B]'
                  }`}
                />
                {saveState === 'saving' ? 'Saving…' : 'Saved'}
              </span>
            </div>
          </button>

          <button
            id="canvas-delete-btn"
            type="button"
            onClick={onRequestDeleteBook}
            aria-label="Delete book"
            title="Delete book"
            className="btn-tactile-paper h-10 w-10 shrink-0 rounded-xl p-0 text-taupe hover:border-crimson/35 hover:text-crimson"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Compact Pen & Paper Toolbar Strip */}
        <div className="border-t border-border/60 bg-paper">
          <div className="no-scrollbar mx-auto flex w-full max-w-3xl items-center gap-2 overflow-x-auto px-3 py-2 sm:px-4">
            {/* Font selector trigger */}
            <button
              id="toolbar-font-btn"
              type="button"
              onClick={() => togglePanel('font')}
              aria-expanded={activePanel === 'font'}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-100 ${
                activePanel === 'font'
                  ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                  : 'border-border bg-surface text-ink shadow-tactile-sm hover:border-border-deep active:translate-y-[1.5px]'
              }`}
            >
              <span
                className="text-[13.5px] leading-none"
                style={{ fontFamily: currentFont.family }}
              >
                {currentFont.label}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                  activePanel === 'font' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Ink swatch selector trigger */}
            <button
              id="toolbar-ink-btn"
              type="button"
              onClick={() => togglePanel('ink')}
              aria-expanded={activePanel === 'ink'}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-100 ${
                activePanel === 'ink'
                  ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                  : 'border-border bg-surface text-ink shadow-tactile-sm hover:border-border-deep active:translate-y-[1.5px]'
              }`}
            >
              <span
                className="h-3.5 w-3.5 rounded-full border border-black/15 ring-1 ring-white/40"
                style={{ backgroundColor: currentInk.hex }}
              />
              <span>{currentInk.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                  activePanel === 'ink' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Paper style selector trigger */}
            <button
              id="toolbar-paper-btn"
              type="button"
              onClick={() => togglePanel('paper')}
              aria-expanded={activePanel === 'paper'}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-100 ${
                activePanel === 'paper'
                  ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                  : 'border-border bg-surface text-ink shadow-tactile-sm hover:border-border-deep active:translate-y-[1.5px]'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-3.5 w-3.5 rounded-[4px] border border-border-deep ${
                  currentPaper.id === 'ruled'
                    ? 'paper-preview-ruled'
                    : currentPaper.id === 'dotted'
                      ? 'paper-preview-dotted'
                      : 'paper-preview-plain'
                }`}
              />
              <span>{currentPaper.shortLabel}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 opacity-70 transition-transform ${
                  activePanel === 'paper' ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {/* Expandable style drawer */}
          {activePanel === 'font' && (
            <div className="animate-drawer-in border-t border-border/70 bg-paper-sheet">
              <div className="no-scrollbar mx-auto flex w-full max-w-3xl items-stretch gap-2 overflow-x-auto px-3 py-3 sm:px-4">
                {WRITING_FONTS.map((font) => {
                  const isActive = font.id === currentFont.id
                  return (
                    <button
                      key={font.id}
                      id={`font-option-${font.id}`}
                      type="button"
                      onClick={() => handleSelectFont(font.id)}
                      aria-pressed={isActive}
                      className={`flex min-w-[104px] shrink-0 flex-col items-start justify-between rounded-xl border px-3 py-2 text-left transition-all duration-100 ${
                        isActive
                          ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                          : 'border-border bg-surface text-ink shadow-tactile-sm hover:border-border-deep active:translate-y-[1.5px]'
                      }`}
                    >
                      <span
                        className="text-[17px] leading-tight"
                        style={{ fontFamily: font.family }}
                      >
                        {font.label}
                      </span>
                      <span
                        className={`mt-1 text-[10px] font-medium uppercase tracking-wider ${
                          isActive ? 'text-paper/70' : 'text-taupe-light'
                        }`}
                      >
                        {font.category}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {activePanel === 'ink' && (
            <div className="animate-drawer-in border-t border-border/70 bg-paper-sheet">
              <div className="no-scrollbar mx-auto flex w-full max-w-3xl items-center gap-2.5 overflow-x-auto px-3 py-3 sm:px-4">
                {INK_COLORS.map((ink) => {
                  const isActive = ink.id === currentInk.id
                  return (
                    <button
                      key={ink.id}
                      id={`ink-option-${ink.id}`}
                      type="button"
                      onClick={() => handleSelectInk(ink.id)}
                      aria-pressed={isActive}
                      aria-label={ink.label}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-100 ${
                        isActive
                          ? 'border-ink-deep bg-surface text-ink shadow-tactile ring-1 ring-ink/15'
                          : 'border-border bg-surface/80 text-taupe shadow-tactile-sm hover:text-ink active:translate-y-[1.5px]'
                      }`}
                    >
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15"
                        style={{ backgroundColor: ink.hex }}
                      >
                        {isActive && (
                          <Check className="h-3 w-3 stroke-[3] text-paper" />
                        )}
                      </span>
                      <span>{ink.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {activePanel === 'paper' && (
            <div className="animate-drawer-in border-t border-border/70 bg-paper-sheet">
              <div className="mx-auto grid w-full max-w-3xl grid-cols-3 gap-2.5 px-3 py-3 sm:px-4">
                {PAPER_STYLES.map((paper) => {
                  const isActive = paper.id === currentPaper.id
                  const previewClass =
                    paper.id === 'ruled'
                      ? 'paper-preview-ruled'
                      : paper.id === 'dotted'
                        ? 'paper-preview-dotted'
                        : 'paper-preview-plain'
                  return (
                    <button
                      key={paper.id}
                      id={`paper-option-${paper.id}`}
                      type="button"
                      onClick={() => handleSelectPaper(paper.id)}
                      aria-pressed={isActive}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2 text-xs font-medium transition-all duration-100 ${
                        isActive
                          ? 'border-ink-deep bg-ink text-paper shadow-tactile-ink'
                          : 'border-border bg-surface text-taupe shadow-tactile-sm hover:text-ink active:translate-y-[1.5px]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-8 w-full rounded-lg border border-border-deep/70 ${previewClass}`}
                      />
                      <span className="truncate">{paper.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Distraction-Free Writing Sheet */}
      <main
        className="flex min-h-0 flex-1 justify-center overflow-hidden bg-paper-sheet"
        onClick={() => {
          if (activePanel) setActivePanel(null)
        }}
      >
        <div className="relative flex h-full w-full max-w-3xl flex-col">
          <textarea
            ref={textareaRef}
            id="writing-canvas-textarea"
            value={activeSection?.content || ''}
            onChange={handleContentChange}
            placeholder={`Begin writing ${activeSection?.title || 'here'}…`}
            spellCheck="true"
            autoCapitalize="sentences"
            autoCorrect="on"
            className={`writing-textarea h-full w-full flex-1 resize-none border-0 px-5 pb-32 focus:outline-none sm:px-9 ${paperSurfaceClass}`}
            style={{
              '--line-height': `${currentFont.lineHeight}px`,
              '--pad-top': `${CANVAS_PAD_TOP}px`,
              paddingTop: `${CANVAS_PAD_TOP}px`,
              fontFamily: currentFont.family,
              fontSize: `${currentFont.fontSize}px`,
              lineHeight: `${currentFont.lineHeight}px`,
              letterSpacing: currentFont.letterSpacing,
              color: currentInk.hex,
              caretColor: currentInk.hex,
            }}
          />
        </div>
      </main>
    </div>
  )
}
