# PDF Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Accept PDF uploads alongside images, send them as documents to the OCR API, and show a filename-based preview for PDFs.

**Architecture:** Three files change. `extract.ts` branches the API content block between `"image"` and `"document"` based on media type. `App.tsx` adds a `fileName` state so the UI can show a name for non-image files. `ImageUpload.tsx` accepts PDFs, updates its copy, and renders a filename placeholder instead of an `<img>` tag when the file is a PDF.

**Tech Stack:** React 19, TypeScript, Vite (no new dependencies)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `src/api/extract.ts` | Modify lines 86-91 | Branch content block type between `image` and `document` |
| `src/App.tsx` | Modify lines 9-28, 63-65 | Add `fileName` state, pass it to `ImageUpload` |
| `src/components/ImageUpload.tsx` | Modify lines 1-69 | Accept PDF, update copy, render PDF placeholder |

---

### Task 1: Branch API content type for PDFs (extract.ts)

**Files:**
- Modify: `src/api/extract.ts:86-91`

- [ ] **Step 1: Update the content block in `extractInvoice`**

In `src/api/extract.ts`, replace the hardcoded `"image"` content block (lines 86-91) with a conditional:

```typescript
            {
              type: mediaType === "application/pdf" ? "document" : "image",
              source: { type: "base64", media_type: mediaType, data: imageBase64 },
            },
```

This is the only change in this file. The rest of the function (prompt, parsing, usage tracking) stays the same.

- [ ] **Step 2: Verify the app still builds**

Run: `npx vite build`
Expected: Build succeeds with no type errors.

- [ ] **Step 3: Commit**

```bash
git add src/api/extract.ts
git commit -m "feat: branch API content type for PDF vs image uploads"
```

---

### Task 2: Add fileName state and pass it to ImageUpload (App.tsx)

**Files:**
- Modify: `src/App.tsx:9-28, 63`

- [ ] **Step 1: Add `fileName` state**

In `src/App.tsx`, add a new state variable after line 11 (`mediaType` state):

```typescript
  const [fileName, setFileName] = useState<string | null>(null);
```

- [ ] **Step 2: Store filename in `handleFile`**

In the `handleFile` function, add `setFileName(file.name);` right after `setUsage(null);` (after line 20). The updated function:

```typescript
  const handleFile = (file: File) => {
    setData(null);
    setError(null);
    setUsage(null);
    setFileName(file.name);
    setMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImage(result);
      setImageBase64(result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };
```

- [ ] **Step 3: Pass `fileName` and `mediaType` to ImageUpload**

Change the `<ImageUpload>` usage (line 63) from:

```tsx
      <ImageUpload image={image} onFile={handleFile} />
```

to:

```tsx
      <ImageUpload image={image} onFile={handleFile} fileName={fileName} mediaType={mediaType} />
```

- [ ] **Step 4: Verify the app still builds**

Run: `npx vite build`
Expected: Build will fail because `ImageUpload` doesn't accept the new props yet. That's expected — Task 3 fixes it.

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx
git commit -m "feat: track fileName state and pass it to ImageUpload"
```

---

### Task 3: Update ImageUpload to accept PDFs and show PDF preview (ImageUpload.tsx)

**Files:**
- Modify: `src/components/ImageUpload.tsx:1-69`

- [ ] **Step 1: Update the props interface**

In `src/components/ImageUpload.tsx`, replace the `ImageUploadProps` interface (lines 3-6) with:

```typescript
interface ImageUploadProps {
  image: string | null;
  onFile: (file: File) => void;
  fileName: string | null;
  mediaType: string;
}
```

- [ ] **Step 2: Update the component signature**

Change the destructured props (line 8) from:

```typescript
export default function ImageUpload({ image, onFile }: ImageUploadProps) {
```

to:

```typescript
export default function ImageUpload({ image, onFile, fileName, mediaType }: ImageUploadProps) {
```

- [ ] **Step 3: Add a helper to detect PDFs**

Add this line right after the `fileRef` declaration (after line 9):

```typescript
  const isPdf = mediaType === "application/pdf";
```

- [ ] **Step 4: Update the file input accept attribute**

Change the `accept` attribute (line 37) from:

```tsx
        accept="image/*"
```

to:

```tsx
        accept="image/*,application/pdf"
```

- [ ] **Step 5: Update the preview area**

Replace the entire conditional render block (lines 45-66) — from `{image ? (` through the closing `)}` — with:

```tsx
      {image ? (
        isPdf ? (
          <div style={{ padding: 20 }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📄</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>
              {fileName || "document.pdf"}
            </div>
          </div>
        ) : (
          <img
            src={image}
            alt="Invoice"
            style={{
              maxHeight: 300,
              maxWidth: "100%",
              borderRadius: 8,
              objectFit: "contain",
            }}
          />
        )
      ) : (
        <div>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📄</div>
          <div style={{ fontWeight: 600, color: "#374151" }}>
            Drop invoice here
          </div>
          <div style={{ color: "#9ca3af", fontSize: 13, marginTop: 4 }}>
            Printed, scanned, or handwritten — JPG, PNG, WEBP, PDF
          </div>
        </div>
      )}
```

- [ ] **Step 6: Verify the app builds**

Run: `npx vite build`
Expected: Build succeeds with no type errors.

- [ ] **Step 7: Manual smoke test**

Run: `npx vite dev`

Test these scenarios:
1. Drag-and-drop an image — should show image preview, extract button works as before.
2. Click to browse, pick a PDF — should show "📄 filename.pdf" instead of an image preview.
3. Click Extract on a PDF — should send the request to the API and display results.
4. Upload an image after a PDF — preview should switch back to the image.

- [ ] **Step 8: Commit**

```bash
git add src/components/ImageUpload.tsx
git commit -m "feat: accept PDF uploads with filename preview"
```
