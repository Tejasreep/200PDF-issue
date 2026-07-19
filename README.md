# Document Navigation Engine — Prototype

Small, fully working demo for stakeholder approval using a real sustainability journal PDF
(`public/s43621-025-01621-y.pdf` — Indiran et al., *Discover Sustainability*).

## What it shows

1. Focus a form field on the left  
2. Real PDF jumps to the mapped page  
3. Viewer scrolls the highlighted region into view  
4. Highlight rectangle animates onto the mapped area  

No per-field PNG images. Locations live in `src/mapping/mapping.json` as normalized `0-1` coordinates.

## Run

```bash
npm install
npm run dev
```

## Architecture (prototype)

| Module | Role |
|--------|------|
| `MappingStore` | Field → page/bounds data |
| `NavigationEngine` | Form focus → page + active highlight |
| `DocumentNavigator` + `PdfPage` | PDF.js rendering (document loaded once) |
| `HighlightOverlay` | Framer Motion rectangle |
| `FormPanel` | Dynamic metadata form |

## Out of scope (intentionally)

- Admin draw-to-map editor  
- Persistence beyond static JSON  
- Perfect pixel-accurate mappings (approximate demo regions for approval)

Those come after approval of this interaction model.

## Switching to a new PDF

See **[NEW_PDF_GUIDE.md](./NEW_PDF_GUIDE.md)** for the full work checklist.
