import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = pdfWorker

const PDF_URL = '/s43621-025-01621-y.pdf'

let documentPromise: Promise<PDFDocumentProxy> | null = null

/** Load the journal PDF once and reuse the document proxy. */
export function loadJournalPdf(): Promise<PDFDocumentProxy> {
  if (!documentPromise) {
    documentPromise = getDocument({ url: PDF_URL }).promise
  }
  return documentPromise
}

export const JOURNAL_PDF_URL = PDF_URL
