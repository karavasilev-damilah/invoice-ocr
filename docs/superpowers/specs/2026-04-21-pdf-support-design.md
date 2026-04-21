# PDF Support for Invoice OCR

## Summary

Add PDF upload support alongside existing image upload. PDFs are sent as raw base64 to the OCR API (no client-side rendering). All pages are processed by the model and merged into a single invoice result. No new dependencies.

## Changes

### 1. File acceptance (ImageUpload.tsx)

- Update the file input `accept` attribute from `image/*` to `image/*,application/pdf`.
- The drag-and-drop handler already receives any file; add validation to accept both image and PDF MIME types.
- Update the upload area copy:
  - Heading: "Drop invoice here" (was "Drop invoice image here")
  - Subtext: "Printed, scanned, or handwritten — JPG, PNG, WEBP, PDF" (add PDF)
  - Icon: "📄" (was "🖼️") — a more generic document icon

### 2. File processing (App.tsx)

`handleFile()` currently reads the file as a data URL, extracts base64, and stores the media type. This flow works identically for PDFs — `FileReader.readAsDataURL()` handles any file type.

Add:
- Store the filename in state (e.g. `fileName`) so the preview can show it for PDFs.
- Detect whether the file is a PDF via its MIME type (`file.type === "application/pdf"` or checking if media type starts with `application/pdf`).
- Store a boolean or the media type so downstream components know whether to show an image preview or a PDF placeholder.

### 3. API request format (extract.ts)

The `extractInvoiceData` function currently sends the image as:

```json
{ "type": "image", "source": { "type": "base64", "media_type": "<image mime>", "data": "<base64>" } }
```

For PDFs, send as:

```json
{ "type": "document", "source": { "type": "base64", "media_type": "application/pdf", "data": "<base64>" } }
```

The function signature changes to accept a `mediaType` parameter (it currently accepts `imageBase64` and `mediaType`). Add branching: if `mediaType` is `application/pdf`, use `type: "document"`; otherwise use `type: "image"`.

### 4. Upload preview (ImageUpload.tsx)

After file selection:
- **Images**: show the `<img>` preview (unchanged).
- **PDFs**: show a styled placeholder with a PDF icon and the filename, e.g. "📄 invoice.pdf". No embedded viewer, no extra library.

### 5. Extract button

No changes — the "Extract Data" button works the same regardless of file type.

## What stays the same

- **Extraction prompt** (extract.ts): unchanged. The prompt already handles various invoice formats.
- **InvoiceData interface**: unchanged. Output schema is input-format-agnostic.
- **ExtractedData component**: unchanged. Displays the same fields.
- **UsagePanel**: unchanged. Token tracking works regardless of input type.
- **API configuration** (api.ts): unchanged.

## Dependencies

None added. Zero new packages.

## Files modified

| File | Change |
|------|--------|
| `src/App.tsx` | Add `fileName` state, update `handleFile` to detect PDF vs image |
| `src/components/ImageUpload.tsx` | Accept PDF in file input, update copy/icon, add PDF preview placeholder |
| `src/api/extract.ts` | Branch content type between `image` and `document` based on media type |
