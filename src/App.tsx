import { useState, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { extractInvoice } from "./api/extract";
import type { InvoiceData, UsageInfo } from "./api/extract";
import ImageUpload from "./components/ImageUpload";
import UsagePanel from "./components/UsagePanel";
import ExtractedData from "./components/ExtractedData";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

async function pdfToImages(dataUrl: string): Promise<{ base64: string; mediaType: string }[]> {
  const raw = atob(dataUrl.split(",")[1]);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);

  const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
  const results: { base64: string; mediaType: string }[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport }).promise;
    const png = canvas.toDataURL("image/png");
    results.push({ base64: png.split(",")[1], mediaType: "image/png" });
  }

  return results;
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState("image/jpeg");
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<InvoiceData | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileDataUrl = useRef<string | null>(null);

  const handleFile = (file: File) => {
    setData(null);
    setError(null);
    setUsage(null);
    setFileName(file.name);
    setMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      fileDataUrl.current = result;
      setImage(result);
    };
    reader.readAsDataURL(file);
  };

  const extract = async () => {
    if (!fileDataUrl.current) return;
    setLoading(true);
    setError(null);
    setUsage(null);
    try {
      let images: { base64: string; mediaType: string }[];
      if (mediaType === "application/pdf") {
        images = await pdfToImages(fileDataUrl.current);
      } else {
        const base64 = fileDataUrl.current.split(",")[1];
        images = [{ base64, mediaType }];
      }
      const result = await extractInvoice(images);
      setData(result.data);
      setUsage(result.usage);
    } catch {
      setError("Failed to extract data. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div
      style={{
        maxWidth: 920,
        margin: "0 auto",
        padding: "48px 24px 64px",
      }}
    >
      {/* Header */}
      <div
        style={{
          animation: "fadeInUp 0.6s ease-out both",
          marginBottom: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 8,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "var(--accent-glow)",
              border: "1px solid var(--accent-dim)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" x2="8" y1="13" y2="13" />
              <line x1="16" x2="8" y1="17" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              fontWeight: 400,
              color: "var(--text-primary)",
              letterSpacing: "-0.01em",
            }}
          >
            Invoice Extractor
          </h1>
        </div>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: 15,
            lineHeight: 1.5,
            paddingLeft: 54,
          }}
        >
          Upload any invoice — printed, scanned, or handwritten — to extract structured data.
        </p>
      </div>

      {/* Upload area */}
      <div style={{ animation: "fadeInUp 0.6s ease-out 0.1s both" }}>
        <ImageUpload
          image={image}
          onFile={handleFile}
          fileName={fileName}
          mediaType={mediaType}
          loading={loading}
        />
      </div>

      {/* Extract button */}
      {image && (
        <div style={{ animation: "fadeInUp 0.4s ease-out both" }}>
          <button
            onClick={extract}
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px 0",
              borderRadius: "var(--radius)",
              border: "1px solid var(--accent-dim)",
              background: loading
                ? "var(--bg-card)"
                : "linear-gradient(135deg, var(--accent-dim) 0%, var(--accent) 100%)",
              color: loading ? "var(--text-secondary)" : "var(--bg-deep)",
              fontFamily: "var(--font-body)",
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: "0.02em",
              cursor: loading ? "not-allowed" : "pointer",
              marginBottom: 24,
              transition: "all 0.3s ease",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {loading && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, transparent, var(--accent-glow), transparent)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.5s infinite linear",
                }}
              />
            )}
            <span style={{ position: "relative" }}>
              {loading ? "Extracting..." : "Extract Data"}
            </span>
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            background: "var(--danger-bg)",
            border: "1px solid rgba(248, 113, 113, 0.2)",
            borderRadius: "var(--radius)",
            padding: "14px 18px",
            color: "var(--danger)",
            fontSize: 14,
            marginBottom: 20,
            animation: "fadeInUp 0.3s ease-out both",
          }}
        >
          {error}
        </div>
      )}

      {/* Usage stats */}
      {usage && (
        <div style={{ animation: "fadeInUp 0.5s ease-out both" }}>
          <UsagePanel usage={usage} />
        </div>
      )}

      {/* Extracted data */}
      {data && (
        <div style={{ animation: "fadeInUp 0.5s ease-out 0.1s both" }}>
          <ExtractedData data={data} />
        </div>
      )}
    </div>
  );
}
