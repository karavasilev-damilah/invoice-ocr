import { useRef, useState } from "react";

interface ImageUploadProps {
  image: string | null;
  onFile: (file: File) => void;
  fileName: string | null;
  mediaType: string;
  loading?: boolean;
}

export default function ImageUpload({ image, onFile, fileName, mediaType, loading }: ImageUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const isPdf = mediaType === "application/pdf";
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onClick={() => fileRef.current?.click()}
      style={{
        border: `1.5px dashed ${dragging ? "var(--accent)" : image ? "var(--border-light)" : "var(--border)"}`,
        borderRadius: "var(--radius-lg)",
        padding: image ? 16 : 48,
        textAlign: "center",
        cursor: "pointer",
        background: dragging
          ? "var(--accent-glow)"
          : image
            ? "var(--bg-card)"
            : "var(--bg-surface)",
        marginBottom: 20,
        transition: "all 0.3s ease",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />

      {/* Scan line animation when loading */}
      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 2,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              height: 3,
              background: "linear-gradient(90deg, transparent, var(--accent), transparent)",
              boxShadow: "0 0 20px var(--accent), 0 0 60px var(--accent-glow-strong)",
              animation: "scanLine 2s ease-in-out infinite",
            }}
          />
        </div>
      )}

      {image ? (
        isPdf ? (
          <div style={{ padding: 24 }}>
            <div
              style={{
                width: 64,
                height: 64,
                margin: "0 auto 16px",
                borderRadius: 14,
                background: "var(--accent-glow)",
                border: "1px solid var(--accent-dim)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div
              style={{
                fontWeight: 600,
                color: "var(--text-primary)",
                fontSize: 15,
                marginBottom: 4,
              }}
            >
              {fileName || "document.pdf"}
            </div>
            <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
              PDF document ready
            </div>
          </div>
        ) : (
          <img
            src={image}
            alt="Invoice"
            style={{
              maxHeight: 320,
              maxWidth: "100%",
              borderRadius: "var(--radius)",
              objectFit: "contain",
              opacity: loading ? 0.5 : 1,
              transition: "opacity 0.3s ease",
            }}
          />
        )
      ) : (
        <div>
          <div
            style={{
              width: 72,
              height: 72,
              margin: "0 auto 20px",
              borderRadius: 18,
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.3s ease",
            }}
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" x2="12" y1="3" y2="15" />
            </svg>
          </div>
          <div
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 400,
              fontSize: 20,
              color: "var(--text-primary)",
              marginBottom: 8,
            }}
          >
            Drop your invoice here
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.5 }}>
            Printed, scanned, or handwritten
          </div>
          <div
            style={{
              display: "inline-flex",
              gap: 6,
              marginTop: 16,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {["JPG", "PNG", "WEBP", "PDF"].map((fmt) => (
              <span
                key={fmt}
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  color: "var(--text-muted)",
                  background: "var(--bg-card)",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                  padding: "4px 10px",
                }}
              >
                {fmt}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
