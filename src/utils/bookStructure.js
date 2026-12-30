import { countWords, generateId } from './text'

export function createSection({ title = 'Section 1', content = '', updatedAt = Date.now(), id } = {}) {
  return {
    id: id || generateId('sec'),
    title: title.trim() || 'Untitled Section',
    content: typeof content === 'string' ? content : '',
    wordCount: countWords(content),
    updatedAt: typeof updatedAt === 'number' ? updatedAt : Date.now(),
  }
}

export function createChapter({ title = 'Chapter 1', sections, id } = {}) {
  const safeSections =
    Array.isArray(sections) && sections.length > 0
      ? sections
      : [createSection({ title: 'Section 1', content: '' })]

  return {
    id: id || generateId('ch'),
    title: title.trim() || 'Untitled Chapter',
    sections: safeSections,
  }
}

export function createDefaultChapters(now = Date.now()) {
  return [
    createChapter({
      title: 'Chapter 1',
      sections: [createSection({ title: 'Section 1', content: '', updatedAt: now })],
    }),
  ]
}

export function getSectionWordCount(section) {
  if (!section) return 0
  if (typeof section.content === 'string') {
    return countWords(section.content)
  }
  return typeof section.wordCount === 'number' ? section.wordCount : 0
}

export function getChapterWordCount(chapter) {
  if (!chapter || !Array.isArray(chapter.sections)) return 0
  return chapter.sections.reduce((sum, sec) => sum + getSectionWordCount(sec), 0)
}

export function getBookWordCount(book) {
  if (!book || !Array.isArray(book.chapters)) return 0
  return book.chapters.reduce((sum, ch) => sum + getChapterWordCount(ch), 0)
}

export function getBookChapterCount(book) {
  if (!book || !Array.isArray(book.chapters)) return 0
  return book.chapters.length
}

export function getBookPreviewText(book) {
  if (!book || !Array.isArray(book.chapters)) return ''
  for (const chapter of book.chapters) {
    if (!Array.isArray(chapter.sections)) continue
    for (const section of chapter.sections) {
      if (section && typeof section.content === 'string' && section.content.trim().length > 0) {
        return section.content
      }
    }
  }
  return ''
}

export function formatChapterCount(count) {
  return count === 1 ? '1 chapter' : `${count.toLocaleString()} chapters`
}

function getNextPrefixedNumber(titles, prefix) {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`^${escaped}\\s+(\\d+)$`, 'i')
  let maxNum = 0
  for (const raw of titles) {
    if (typeof raw !== 'string') continue
    const match = raw.trim().match(regex)
    if (match) {
      const n = Number.parseInt(match[1], 10)
      if (!Number.isNaN(n) && n > maxNum) {
        maxNum = n
      }
    }
  }
  return maxNum + 1
}

export function getChapterPresets(chapters = []) {
  const titles = chapters.map((c) => c.title)
  const nextChapterNum = getNextPrefixedNumber(titles, 'Chapter')
  return [
    'Preface',
    'Prologue',
    'Introduction',
    `Chapter ${nextChapterNum}`,
    'Interlude',
    'Epilogue',
    'Afterword',
    'Appendix',
    'Notes',
  ]
}

export function getSectionPresets(sections = []) {
  const titles = sections.map((s) => s.title)
  const nextSectionNum = getNextPrefixedNumber(titles, 'Section')
  const nextSceneNum = getNextPrefixedNumber(titles, 'Scene')
  const nextPartNum = getNextPrefixedNumber(titles, 'Part')
  return [
    `Section ${nextSectionNum}`,
    `Scene ${nextSceneNum}`,
    `Part ${nextPartNum}`,
    'Opening',
    'Subheading',
    'Flashback',
    'Dialogue',
    'Notes',
  ]
}

function normalizeSection(raw, fallbackTime, index) {
  const content = typeof raw?.content === 'string' ? raw.content : ''
  const title =
    typeof raw?.title === 'string' && raw.title.trim().length > 0
      ? raw.title.trim()
      : `Section ${index + 1}`
  return {
    id: typeof raw?.id === 'string' && raw.id.trim() ? raw.id : generateId('sec'),
    title,
    content,
    wordCount: countWords(content),
    updatedAt: typeof raw?.updatedAt === 'number' ? raw.updatedAt : fallbackTime,
  }
}

function normalizeChapter(raw, fallbackTime, index) {
  const title =
    typeof raw?.title === 'string' && raw.title.trim().length > 0
      ? raw.title.trim()
      : `Chapter ${index + 1}`
  const id = typeof raw?.id === 'string' && raw.id.trim() ? raw.id : generateId('ch')

  let sections
  if (Array.isArray(raw?.sections) && raw.sections.length > 0) {
    sections = raw.sections.map((sec, sIdx) => normalizeSection(sec, fallbackTime, sIdx))
  } else {
    // Migration path: older chapter record with flat content and no sections array
    const legacyContent = typeof raw?.content === 'string' ? raw.content : ''
    const legacyUpdated =
      typeof raw?.updatedAt === 'number' ? raw.updatedAt : fallbackTime
    sections = [
      createSection({
        title: 'Section 1',
        content: legacyContent,
        updatedAt: legacyUpdated,
      }),
    ]
  }

  return { id, title, sections }
}

/**
 * Normalizes and migrates any book record into the nested chapters[].sections[] schema.
 * Handles:
 * - Legacy flat books ({ content: "..." })
 * - Legacy chapters without sections ({ chapters: [{ id, title, content }] })
 * - Empty chapters/sections arrays
 */
export function normalizeAndMigrateBook(raw, defaults) {
  const now = Date.now()
  const createdAt = typeof raw.createdAt === 'number' ? raw.createdAt : now
  const updatedAt = typeof raw.updatedAt === 'number' ? raw.updatedAt : createdAt

  let chapters
  if (Array.isArray(raw.chapters) && raw.chapters.length > 0) {
    chapters = raw.chapters.map((ch, idx) => normalizeChapter(ch, updatedAt, idx))
  } else {
    // Migration path: legacy flat book record with top-level content string
    const legacyContent = typeof raw.content === 'string' ? raw.content : ''
    chapters = [
      createChapter({
        title: 'Chapter 1',
        sections: [
          createSection({
            title: 'Section 1',
            content: legacyContent,
            updatedAt,
          }),
        ],
      }),
    ]
  }

  // Ensure activeChapterId and activeSectionId always point to a valid chapter & section
  let activeChapter =
    chapters.find((ch) => ch.id === raw.activeChapterId) || chapters[0]
  let activeSection =
    activeChapter.sections.find((sec) => sec.id === raw.activeSectionId) ||
    activeChapter.sections[0]

  return {
    id: raw.id,
    title: raw.title.trim() || 'Untitled',
    genres: Array.isArray(raw.genres)
      ? raw.genres.filter((g) => typeof g === 'string' && g.trim().length > 0)
      : [],
    chapters,
    activeChapterId: activeChapter.id,
    activeSectionId: activeSection.id,
    fontId: typeof raw.fontId === 'string' ? raw.fontId : defaults.fontId,
    inkId: typeof raw.inkId === 'string' ? raw.inkId : defaults.inkId,
    paperId: typeof raw.paperId === 'string' ? raw.paperId : defaults.paperId,
    createdAt,
    updatedAt,
  }
}

export function resolveActivePointers(book) {
  if (!book || !Array.isArray(book.chapters) || book.chapters.length === 0) {
    return { chapter: null, section: null }
  }
  const chapter =
    book.chapters.find((ch) => ch.id === book.activeChapterId) || book.chapters[0]
  const section =
    chapter.sections.find((sec) => sec.id === book.activeSectionId) ||
    chapter.sections[0] ||
    null
  return { chapter, section }
}

export function reorderList(list, fromIndex, toIndex) {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list
  }
  const next = [...list]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}
