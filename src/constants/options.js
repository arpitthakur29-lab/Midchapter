export const PRESET_GENRES = [
  'Business',
  'School',
  'Psychology',
  'Philosophy',
  'Self-Development',
  'History',
  'Biography',
  'Science & Tech',
  'Non-Fiction',
  'Poetry',
  'Essays',
  'Memoir',
  'Literary Fiction',
  'Fantasy',
  'Sci-Fi',
  'Mystery',
  'Thriller',
  'Romance',
  'Historical Fiction',
  'Horror',
]

export const WRITING_FONTS = [
  {
    id: 'kalam',
    label: 'Kalam',
    category: 'Handwriting',
    family: '"Kalam", cursive',
    fontSize: 19,
    lineHeight: 34,
    letterSpacing: '0.01em',
  },
  {
    id: 'caveat',
    label: 'Caveat',
    category: 'Handwriting',
    family: '"Caveat", cursive',
    fontSize: 25,
    lineHeight: 36,
    letterSpacing: '0.01em',
  },
  {
    id: 'indie-flower',
    label: 'Indie Flower',
    category: 'Handwriting',
    family: '"Indie Flower", cursive',
    fontSize: 21,
    lineHeight: 36,
    letterSpacing: '0.015em',
  },
  {
    id: 'dancing-script',
    label: 'Dancing Script',
    category: 'Script',
    family: '"Dancing Script", cursive',
    fontSize: 24,
    lineHeight: 38,
    letterSpacing: '0.01em',
  },
  {
    id: 'patrick-hand',
    label: 'Patrick Hand',
    category: 'Handwriting',
    family: '"Patrick Hand", cursive',
    fontSize: 21,
    lineHeight: 34,
    letterSpacing: '0.015em',
  },
  {
    id: 'lora',
    label: 'Lora',
    category: 'Serif',
    family: '"Lora", Georgia, serif',
    fontSize: 17,
    lineHeight: 32,
    letterSpacing: '0em',
  },
  {
    id: 'merriweather',
    label: 'Merriweather',
    category: 'Serif',
    family: '"Merriweather", Georgia, serif',
    fontSize: 16,
    lineHeight: 32,
    letterSpacing: '-0.005em',
  },
]

export const INK_COLORS = [
  { id: 'fountain-blue', label: 'Fountain Blue', shortLabel: 'Blue', hex: '#1B3B6F' },
  { id: 'classic-black', label: 'Classic Black', shortLabel: 'Black', hex: '#1F1E1C' },
  { id: 'sepia-ink', label: 'Sepia Ink', shortLabel: 'Sepia', hex: '#5C3A21' },
  { id: 'forest-green', label: 'Forest Green', shortLabel: 'Forest', hex: '#234B38' },
  { id: 'burgundy', label: 'Burgundy', shortLabel: 'Burgundy', hex: '#6B1F2E' },
]

export const PAPER_STYLES = [
  { id: 'plain', label: 'Plain Cream', shortLabel: 'Plain' },
  { id: 'ruled', label: 'Ruled Lines', shortLabel: 'Ruled' },
  { id: 'dotted', label: 'Dotted Journal', shortLabel: 'Dotted' },
]

export const DEFAULT_FONT_ID = 'lora'
export const DEFAULT_INK_ID = 'fountain-blue'
export const DEFAULT_PAPER_ID = 'ruled'

export function getFontById(id) {
  return WRITING_FONTS.find((f) => f.id === id) || WRITING_FONTS[5]
}

export function getInkById(id) {
  return INK_COLORS.find((c) => c.id === id) || INK_COLORS[0]
}

export function getPaperById(id) {
  return PAPER_STYLES.find((p) => p.id === id) || PAPER_STYLES[1]
}

export function createStarterBooks() {
  const now = Date.now()
  const ch1IntroText =
    'The kettle stopped whistling a minute before the rain reached the tin awning. Outside, two cedar leaves clung to the rail as though reconsidering the whole idea of October.'
  const ch1SecondText =
    'I opened the notebook to the page where I had stopped the week before, ink still faint from an unfinished sentence. Sometimes the best way back into a chapter is simply to listen until the next ordinary detail asks to be written down.'
  const ch2Text =
    'By dusk the porch floor had cooled, and the yellow lamp inside drew a quiet rectangle across the cedar boards. There was no hurry left in the evening.'

  const prefText =
    'A page does not hurry you.\nIt waits beside the lamp, cream-colored and patient, holding space for the half-formed lines that never survive a loud afternoon.'
  const ch1CraftText =
    'Write the true sentence first.\nThe graceful one can arrive later.'

  const count = (t) => t.trim().split(/\s+/).filter(Boolean).length

  return [
    {
      id: 'starter-1',
      title: 'Autumn on the Porch',
      genres: ['Literary Fiction', 'Essays'],
      chapters: [
        {
          id: 'starter-1-ch-1',
          title: 'Chapter 1',
          sections: [
            {
              id: 'starter-1-sec-1',
              title: 'Opening',
              content: ch1IntroText,
              wordCount: count(ch1IntroText),
              updatedAt: now - 1000 * 60 * 48,
            },
            {
              id: 'starter-1-sec-2',
              title: 'Section 2',
              content: ch1SecondText,
              wordCount: count(ch1SecondText),
              updatedAt: now - 1000 * 60 * 28,
            },
          ],
        },
        {
          id: 'starter-1-ch-2',
          title: 'Chapter 2',
          sections: [
            {
              id: 'starter-1-sec-3',
              title: 'Section 1',
              content: ch2Text,
              wordCount: count(ch2Text),
              updatedAt: now - 1000 * 60 * 35,
            },
          ],
        },
      ],
      activeChapterId: 'starter-1-ch-1',
      activeSectionId: 'starter-1-sec-1',
      fontId: 'lora',
      inkId: 'fountain-blue',
      paperId: 'ruled',
      createdAt: now - 1000 * 60 * 60 * 3,
      updatedAt: now - 1000 * 60 * 28,
    },
    {
      id: 'starter-2',
      title: 'Margins & Quiet Thought',
      genres: ['Philosophy', 'Poetry'],
      chapters: [
        {
          id: 'starter-2-ch-1',
          title: 'Preface',
          sections: [
            {
              id: 'starter-2-sec-1',
              title: 'Opening',
              content: prefText,
              wordCount: count(prefText),
              updatedAt: now - 1000 * 60 * 60 * 6,
            },
          ],
        },
        {
          id: 'starter-2-ch-2',
          title: 'Chapter 1',
          sections: [
            {
              id: 'starter-2-sec-2',
              title: 'Notes',
              content: ch1CraftText,
              wordCount: count(ch1CraftText),
              updatedAt: now - 1000 * 60 * 60 * 5,
            },
          ],
        },
      ],
      activeChapterId: 'starter-2-ch-1',
      activeSectionId: 'starter-2-sec-1',
      fontId: 'caveat',
      inkId: 'sepia-ink',
      paperId: 'dotted',
      createdAt: now - 1000 * 60 * 60 * 26,
      updatedAt: now - 1000 * 60 * 60 * 5,
    },
  ]
}
