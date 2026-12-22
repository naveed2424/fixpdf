import { ToolDefinition } from '../types';

export const EDIT_PDF_TEXT_TOOL: ToolDefinition = {
  id: 'edit-pdf-text',
  name: 'Edit PDF Text Online',
  slug: 'edit-pdf-text',
  category: 'pdf-tools',
  categoryName: 'PDF Tools',
  fromFormat: 'PDF',
  toFormat: 'PDF',
  badge: 'In-Place Text Editor',
  isPopular: true,
  isRecentlyAdded: true,
  isRecommended: true,
  processingMode: 'browser-local',
  maxRecommendedSizeMb: 50,
  shortDescription:
    'Edit existing PDF text directly in place while matching font family, size, ink color, and background — 100% browser-local with zero upload and zero watermark.',
  longDescription:
    'Click any detected line inside a digital PDF to edit wording, fix typos, update invoice totals, or delete lines right in browser RAM. Built on pdfjs-dist and pdf-lib with automatic font matching, background color sampling, overflow warnings, font override controls, plus whiteout, highlights, images, and signature overlays. Scanned image-only PDFs are automatically detected and routed to OCR.',
  acceptedFileTypes: ['.pdf', 'application/pdf'],
  limitations: [
    'Font matching is approximate: built-in standard PDF fonts (Helvetica, Times, Courier) substitute for proprietary embedded fonts; use the inline font override picker and nudge controls to fine-tune alignment.',
    'Scanned or image-only PDFs have no embedded text layer and cannot be edited directly—route those pages to OCR Extract Text or cover lines visually with Whiteout + Add Text.',
    'Built-in PDF standard fonts encode Latin/WinAnsi glyphs; non-Latin characters (such as CJK or Arabic inline replacements) trigger an honest warning notice on export.'
  ],
  troubleshooting: [
    {
      issue: 'Clicking text does not select a box on my PDF',
      fix: 'Your PDF may be a scanned image with no selectable text layer. Check the Scanned Page banner above the canvas and use Whiteout + Add Text or open OCR Extract Text first.'
    },
    {
      issue: 'Replacement text looks wider than the original word',
      fix: 'Leave "Auto-fit width" enabled or click the amber "Overflow · Fit pt" button inside the editor bar to shrink the replacement smoothly into the original slot.'
    },
    {
      issue: 'Background patch looks slightly off on a tinted form',
      fix: 'Use the inline Cover color swatch in the selected line toolbar to match the exact row or box tint manually.'
    }
  ],
  whoCanUse: [
    {
      persona: 'Freelancers & Small Business Owners',
      useCase: 'Fix typos, dates, invoice numbers, and client totals directly on exported PDFs without reopening source design files.'
    },
    {
      persona: 'HR, Legal & Finance Teams',
      useCase: 'Update contracts, offer letters, and sensitive forms locally in browser RAM without uploading confidential documents to cloud servers.'
    },
    {
      persona: 'Students & Job Seekers',
      useCase: 'Correct phone numbers, course titles, or typos on final resumes, cover letters, and university PDFs with zero watermark.'
    }
  ],
  whereToUse: [
    {
      scenario: 'Instant Invoice & Receipt Corrections',
      benefit: 'Edit existing prices and dates directly in place with matched ink and background fill—no ugly white patches.'
    },
    {
      scenario: 'Air-Gapped / Privacy-Sensitive Editing',
      benefit: 'Zero bytes leave your device; works seamlessly on confidential IDs, tax forms, and signed NDAs.'
    }
  ],
  steps: [
    {
      step: 1,
      title: 'Open or Drop Your PDF Locally',
      description: 'Select any PDF or click Try Sample Invoice PDF. Pages render and extract editable text runs inside local browser memory via pdfjs-dist.'
    },
    {
      step: 2,
      title: 'Click Any Text Line to Edit',
      description: 'Select any highlighted text box directly on the page to edit wording, change font family or weight, adjust point size, or match ink and cover colors.'
    },
    {
      step: 3,
      title: 'Optional Overlays & Overflow Check',
      description: 'Add new text, highlights, whiteout blocks, images, or a handwritten signature. Keep Auto-fit width enabled so longer edits fit neatly without overlapping.'
    },
    {
      step: 4,
      title: 'Apply & Download Clean PDF',
      description: 'Click Apply & Export to write modified vector text straight back with pdf-lib and download instantly with zero sign-up and zero watermark.'
    }
  ],
  formatComparison: [
    { feature: 'Edit Existing Text', fromVal: 'Read-only static PDF / whiteout overlay only', toVal: 'In-place editable text with matched background & baseline' },
    { feature: 'Font Preservation', fromVal: 'Single fixed fallback font', toVal: 'Auto-matched Sans / Serif / Mono + Bold / Italic override picker' },
    { feature: 'Privacy', fromVal: 'Uploaded to third-party cloud editors', toVal: '0 bytes uploaded — 100% browser RAM processing' },
    { feature: 'Watermark / Sign-Up', fromVal: 'Often locked behind email gates', toVal: 'Zero sign-up, zero watermark on free tier (3 exports/hr guide)' }
  ],
  seoKeywords: {
    shortTail: [
      'edit pdf text',
      'online pdf editor',
      'pdf editor free',
      'edit existing pdf text',
      'pdf text editor no upload'
    ],
    longTail: [
      'edit existing text in pdf online free without uploading file',
      'sejda alternative browser local pdf text editor no watermark',
      'change words and numbers in pdf invoice free no signup',
      'edit pdf text keeping font and color free online'
    ]
  },
  faq: [
    {
      question: 'Can I edit text in a scanned PDF?',
      answer:
        'Scanned or image-only PDFs do not contain an embedded selectable text layer, so existing pixels cannot be modified directly. Our editor automatically detects scanned pages and lets you either use Whiteout + Add Text visually or jump straight to the OCR Extract Text tool.'
    },
    {
      question: 'Does Edit PDF Text upload my file to any server?',
      answer:
        'No. Rendering, text extraction, pixel color sampling, and final PDF write-back execute 100% locally inside your browser using pdfjs-dist and pdf-lib. Zero bytes of your document are uploaded.'
    },
    {
      question: 'Is Edit PDF Text free without watermarks or sign-up?',
      answer:
        'Yes. The free browser tier requires zero account sign-up and adds zero output watermarks, with a soft 3 tasks/hour, 200-page, and 50 MB guide (plus early-access continuation). Unlimited batch editing and an offline desktop app are on the roadmap.'
    },
    {
      question: 'Will fonts match the original PDF exactly?',
      answer:
        'Font matching is approximate. We automatically detect Sans-Serif (Helvetica), Serif (Times), or Monospace (Courier) plus Bold/Italic weight, size, ink color, and background fill from the PDF, and give you a live font picker, size adjuster, auto-fit width option, and pixel nudge arrows to refine any line.'
    }
  ],
  options: {}
};
