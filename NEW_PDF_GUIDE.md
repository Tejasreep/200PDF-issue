# Guide: Point This App at a New PDF

Use this when you need the form ↔ document navigator for a different PDF at work.

You do **not** need new highlight PNG images.  
You only need:

1. the PDF file  
2. a list of form fields  
3. a `mapping.json` with page + normalized rectangle for each field  

---

## Mental model

```
Form field focus
   → NavigationEngine looks up fieldId in mapping.json
   → jumps to page
   → scrolls highlight into view (no zoom)
   → HighlightOverlay draws the rectangle
```

Coordinates are always **0 to 1**, relative to the page:

| Value | Meaning |
|-------|---------|
| `x: 0` | left edge |
| `x: 1` | right edge |
| `y: 0` | top edge |
| `y: 1` | bottom edge |
| `width` / `height` | fraction of page size |

Example: a box in the middle of the page might be:

```json
{ "x": 0.20, "y": 0.40, "width": 0.55, "height": 0.06 }
```

Never store pixel positions in `mapping.json`.

---

## Files you usually change

| File | What to change |
|------|----------------|
| `public/your-file.pdf` | Put the new PDF here |
| `src/document/pdfLoader.ts` | Update the PDF URL filename |
| `src/mapping/fields.ts` | Form field ids, labels, sections |
| `src/mapping/mapping.json` | page + bounds for each field |
| `src/document/DocumentNavigator.tsx` | Optional page title labels only |
| `src/app/App.tsx` | Optional banner text |

You usually **do not** need to touch:

- `NavigationEngine.ts`
- `HighlightOverlay.tsx`
- `MappingStore.ts`

Those are reusable engine pieces.

---

## Step-by-step checklist

### 1) Add the PDF

Copy your PDF into:

```text
public/my-new-document.pdf
```

Vite serves files from `public/` at the site root, so the URL becomes:

```text
/my-new-document.pdf
```

### 2) Point the loader at it

Edit `src/document/pdfLoader.ts`:

```ts
const PDF_URL = '/my-new-document.pdf'
```

Hard refresh the browser after changing this (`Ctrl+Shift+R`).

### 3) Define the form fields

Edit `src/mapping/fields.ts`.

Every field needs a stable `id`:

```ts
{ id: 'policyNumber', label: 'Policy Number', section: 'Cover', placeholder: 'POL-123' }
```

Rules:

- `id` must be unique
- `id` must match `fieldId` in `mapping.json`
- use sections to group the left panel (`Cover`, `Findings`, etc.)

### 4) Create mappings

Edit `src/mapping/mapping.json`.

One object per field:

```json
{
  "fieldId": "policyNumber",
  "page": 2,
  "section": "Cover",
  "bounds": { "x": 0.12, "y": 0.24, "width": 0.30, "height": 0.035 }
}
```

| Property | Notes |
|----------|-------|
| `fieldId` | Must match `fields.ts` `id` |
| `page` | 1-based page number |
| `bounds` | normalized rectangle |
| `section` | optional label for humans |

### 5) Find good coordinates

You have three practical options.

#### Option A — visual estimate (fastest for demos)

1. Open the PDF page in the app or a PDF viewer  
2. Imagine the page as a 0–100 grid  
3. Convert to decimals:

- left at ~12% → `x: 0.12`
- top at ~24% → `y: 0.24`
- width ~30% → `width: 0.30`
- height ~3.5% → `height: 0.035`

Then focus the field and adjust until the highlight looks right.

#### Option B — browser DevTools click (good enough)

1. Run the app  
2. Focus any field so a page is visible  
3. In DevTools, inspect the PDF page element (`.page-pdf`)  
4. Mentally or with a ruler, estimate percentages of that page box  
5. Update `mapping.json` and save — Vite hot-reloads JSON imports after refresh

#### Option A+ — Admin draw mode (recommended, no math)

The app now has a built-in visual editor:

1. Run the app, click **Admin** (top right)  
2. Pick a field in the left list  
3. Use the page arrows to reach the right PDF page  
4. **Click-drag a rectangle** over the target on the PDF  
5. The normalized coordinates appear live in the panel  
6. Click **Save mapping**  
7. When done, click **Export mapping.json** and replace `src/mapping/mapping.json`  

Edits are auto-saved to your browser (localStorage) until you export.
**Reset to bundled** restores the shipped mappings.

#### Option C — inspect PDF text positions (script, more accurate for text)

From the project root:

```bash
node scripts/inspect-pdf.mjs public/my-new-document.pdf 1
```

That prints text lines with approximate normalized `y` positions for page 1.

Then map fields near those y values.

Example output meaning:

```text
0.181 Eco-innovation methodologies: a literature
```

→ title is near `y: 0.18`, so a title box might be:

```json
{ "x": 0.09, "y": 0.17, "width": 0.72, "height": 0.06 }
```

### 6) Smoke-test the confidence loop

For each important field:

1. Click / focus the field  
2. Confirm correct **page**  
3. Confirm highlight covers the right region  
4. Confirm highlight covers the right region  

Ask yourself:

> “Would a user trust that this is the place they are editing?”

If not, tighten the rectangle.

### 7) Update labels people see

Optional but useful for demos:

- `src/app/App.tsx` banner text  
- `src/form/FormPanel.tsx` form title  
- `PAGE_TITLES` in `DocumentNavigator.tsx`

---

## Worked mini-example

New PDF: `public/invoice-template.pdf`

**fields.ts**

```ts
{ id: 'invoiceNumber', label: 'Invoice Number', section: 'Header', placeholder: 'INV-1001' },
{ id: 'totalAmount', label: 'Total Amount', section: 'Totals', placeholder: '$1,200.00' },
```

**pdfLoader.ts**

```ts
const PDF_URL = '/invoice-template.pdf'
```

**mapping.json**

```json
[
  {
    "fieldId": "invoiceNumber",
    "page": 1,
    "bounds": { "x": 0.62, "y": 0.10, "width": 0.25, "height": 0.03 }
  },
  {
    "fieldId": "totalAmount",
    "page": 1,
    "bounds": { "x": 0.65, "y": 0.78, "width": 0.22, "height": 0.04 }
  }
]
```

---

## Common mistakes

| Mistake | Result | Fix |
|---------|--------|-----|
| Field `id` ≠ `fieldId` | Focus does nothing useful | Make them identical |
| Using pixels (`x: 120`) | Highlight is wrong at other sizes | Use 0–1 only |
| `y` measured from bottom | Highlight is vertically flipped | This app uses top = 0 |
| Wrong page number | Highlight never appears | Pages are 1-based |
| PDF only in project root, not `public/` | Blank / failed load | Put it in `public/` |
| Forgot to change `PDF_URL` | Old PDF still shows | Update `pdfLoader.ts` |
| Opening PDF in another app while Vite watches it | Dev server can crash on Windows | Close the PDF, or keep current `vite.config` ignore rules |

---

## What not to do

- Do **not** generate one PNG per field  
- Do **not** hardcode pixel coordinates into React components  
- Do **not** reload the PDF on every field focus  
- Do **not** put mapping logic inside the form inputs  

Keep mapping data in `mapping.json`.  
Keep rendering in the document layer.  
Keep navigation in `NavigationEngine`.

---

## Suggested workflow at work

1. Drop PDF into `public/`  
2. Update `pdfLoader.ts`  
3. List the 10–30 fields that matter most  
4. Map those fields first (not all 200 on day one)  
5. Demo the confidence loop  
6. Only then expand coverage  

If leadership asks “can this replace highlight images?”, show:

- one PDF load  
- form focus  
- page jump + smooth scroll to highlight  
- animated highlight  
- data stored as coordinates, not images  

---

## Later upgrade path (when ready)

These are intentionally not required for the prototype:

1. **Admin draw mode** — click-drag rectangles to save mappings  
2. **Multiple templates** — one mapping file per PDF template  
3. **Bidirectional nav** — click PDF region → focus form field  
4. **Validation / progress** — show which mapped fields are complete  

Until admin mode exists, treat `mapping.json` as the source of truth and edit it carefully.

---

## Quick command reference

```bash
npm install
npm run dev
npm run build

# inspect text positions on a page
node scripts/inspect-pdf.mjs public/my-new-document.pdf 1
node scripts/inspect-pdf.mjs public/my-new-document.pdf 3
```

App URL is usually:

```text
http://localhost:5173/
```
