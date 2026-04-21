import { useState, useRef } from "react";

const Field = ({ label, value }) =>
  value ? (
    <div className="mb-2">
      <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "#6b7280" }}>{label}</span>
      <div className="text-sm mt-0.5" style={{ color: "#111827" }}>{value}</div>
    </div>
  ) : null;

const StatBox = ({ label, value, sub, color = "#6366f1" }) => (
  <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 10, padding: "12px 16px", flex: 1, minWidth: 120 }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
    <div style={{ fontSize: 22, fontWeight: 700, color }}>{value?.toLocaleString() ?? "—"}</div>
    {sub && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>{sub}</div>}
  </div>
);

export default function InvoiceExtractor() {
  const [image, setImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [mediaType, setMediaType] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [usage, setUsage] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    setData(null); setError(null); setUsage(null);
    setMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target.result);
      setImageBase64(e.target.result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  const extract = async () => {
    if (!imageBase64) return;
    setLoading(true); setError(null); setUsage(null);
    const t0 = performance.now();
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
              { type: "text", text: `You are an expert at reading ALL types of invoices — printed, digital, scanned, photographed, and HANDWRITTEN. Even if the handwriting is messy, the image is tilted, low-res, or partially obscured, do your best to interpret and extract every field.

Instructions:
- Read all text carefully, including handwritten annotations, stamps, and marginalia.
- For ambiguous handwritten characters, make your best guess and note uncertainty with a "?" suffix (e.g. "J. Smith?").
- If a field is truly unreadable, use "[unreadable]". If simply absent, use "".
- Numbers: pay close attention to handwritten digits (1 vs 7, 0 vs 6, etc.) and currency symbols.
- Dates: normalize to a readable format if possible.
- Return ONLY a JSON object — no markdown, no backticks, no preamble, no explanation.

Use this exact structure:
{
  "vendor_name": "",
  "vendor_address": "",
  "vendor_email": "",
  "vendor_phone": "",
  "invoice_number": "",
  "invoice_date": "",
  "due_date": "",
  "bill_to_name": "",
  "bill_to_address": "",
  "bill_to_email": "",
  "line_items": [{ "description": "", "quantity": "", "unit_price": "", "amount": "" }],
  "subtotal": "",
  "tax": "",
  "discount": "",
  "total": "",
  "payment_terms": "",
  "notes": "",
  "confidence": "high | medium | low",
  "confidence_notes": ""
}
Set "confidence" to reflect overall read quality. Use "confidence_notes" to flag specific uncertain fields.` }
            ]
          }]
        })
      });
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      const json = await res.json();
      const text = json.content?.map(b => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      setData(JSON.parse(clean));
      setUsage({ ...json.usage, elapsed });
    } catch (e) {
      setError("Failed to extract data. Please try again.");
    }
    setLoading(false);
  };

  const copyJSON = () => navigator.clipboard.writeText(JSON.stringify(data, null, 2));

  // Rough cost estimate (claude-sonnet-4 pricing: $3/M input, $15/M output)
  const inputCost = usage ? ((usage.input_tokens / 1_000_000) * 3).toFixed(5) : null;
  const outputCost = usage ? ((usage.output_tokens / 1_000_000) * 15).toFixed(5) : null;
  const totalCost = usage ? (parseFloat(inputCost) + parseFloat(outputCost)).toFixed(5) : null;

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: 880, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>📄 Invoice Extractor</h1>
      <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 20 }}>Upload any invoice — printed, scanned, or handwritten — to extract structured data.</p>

      {/* Upload */}
      <div
        onDrop={handleDrop} onDragOver={e => e.preventDefault()}
        onClick={() => fileRef.current.click()}
        style={{
          border: "2px dashed #d1d5db", borderRadius: 12, padding: 24,
          textAlign: "center", cursor: "pointer", background: image ? "#f9fafb" : "#fff",
          marginBottom: 16, transition: "border-color 0.2s"
        }}
        onMouseEnter={e => e.currentTarget.style.borderColor = "#6366f1"}
        onMouseLeave={e => e.currentTarget.style.borderColor = "#d1d5db"}
      >
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }}
          onChange={e => handleFile(e.target.files[0])} />
        {image ? (
          <img src={image} alt="Invoice" style={{ maxHeight: 300, maxWidth: "100%", borderRadius: 8, objectFit: "contain" }} />
        ) : (
          <div>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🖼️</div>
            <div style={{ fontWeight: 600, color: "#374151" }}>Drop invoice image here</div>
            <div style={{ color: "#9ca3af", fontSize: 13, marginTop: 4 }}>Printed, scanned, or handwritten — JPG, PNG, WEBP</div>
          </div>
        )}
      </div>

      {image && (
        <button onClick={extract} disabled={loading} style={{
          width: "100%", padding: "10px 0", borderRadius: 8, border: "none",
          background: loading ? "#a5b4fc" : "#6366f1", color: "#fff",
          fontWeight: 600, fontSize: 15, cursor: loading ? "not-allowed" : "pointer", marginBottom: 20
        }}>
          {loading ? "⏳ Extracting..." : "✨ Extract Data"}
        </button>
      )}

      {error && <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: 12, color: "#dc2626", fontSize: 14, marginBottom: 16 }}>{error}</div>}

      {/* Token Usage Panel */}
      {usage && (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 16, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 12 }}>⚡ API Usage</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
            <StatBox label="Input Tokens" value={usage.input_tokens} sub="image + prompt" color="#6366f1" />
            <StatBox label="Output Tokens" value={usage.output_tokens} sub="JSON response" color="#0891b2" />
            <StatBox label="Total Tokens" value={usage.input_tokens + usage.output_tokens} sub="combined" color="#7c3aed" />
            <StatBox label="Latency" value={`${usage.elapsed}s`} sub="end-to-end" color="#059669" />
          </div>
          <div style={{ background: "#f9fafb", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#6b7280", display: "flex", gap: 24, flexWrap: "wrap" }}>
            <span>💸 Input cost: <strong style={{ color: "#374151" }}>${inputCost}</strong></span>
            <span>💸 Output cost: <strong style={{ color: "#374151" }}>${outputCost}</strong></span>
            <span>💰 Total est. cost: <strong style={{ color: "#6366f1" }}>${totalCost}</strong></span>
            <span style={{ color: "#9ca3af" }}>Based on Sonnet 4 pricing ($3/M in · $15/M out)</span>
          </div>
        </div>
      )}

      {/* Extracted Data */}
      {data && (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Extracted Data</h2>
            <button onClick={copyJSON} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "1px solid #d1d5db", background: "#f9fafb", cursor: "pointer" }}>Copy JSON</button>
          </div>

          {data.confidence && (
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 14,
              padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
              background: data.confidence === "high" ? "#dcfce7" : data.confidence === "medium" ? "#fef9c3" : "#fee2e2",
              color: data.confidence === "high" ? "#15803d" : data.confidence === "medium" ? "#a16207" : "#b91c1c"
            }}>
              {data.confidence === "high" ? "✅" : data.confidence === "medium" ? "⚠️" : "❗"}
              Read confidence: {data.confidence.toUpperCase()}
              {data.confidence_notes ? ` — ${data.confidence_notes}` : ""}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "#6366f1", marginBottom: 8, marginTop: 0 }}>VENDOR</h3>
              <Field label="Name" value={data.vendor_name} />
              <Field label="Address" value={data.vendor_address} />
              <Field label="Email" value={data.vendor_email} />
              <Field label="Phone" value={data.vendor_phone} />
            </div>
            <div>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "#6366f1", marginBottom: 8, marginTop: 0 }}>BILL TO</h3>
              <Field label="Name" value={data.bill_to_name} />
              <Field label="Address" value={data.bill_to_address} />
              <Field label="Email" value={data.bill_to_email} />
            </div>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: "12px 0" }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0 24px" }}>
            <Field label="Invoice #" value={data.invoice_number} />
            <Field label="Invoice Date" value={data.invoice_date} />
            <Field label="Due Date" value={data.due_date} />
            <Field label="Payment Terms" value={data.payment_terms} />
          </div>

          {data.line_items?.some(i => i.description) && (
            <>
              <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: "12px 0" }} />
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "#6366f1", marginBottom: 8 }}>LINE ITEMS</h3>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f9fafb" }}>
                    {["Description", "Qty", "Unit Price", "Amount"].map(h => (
                      <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: "#6b7280", fontWeight: 600, borderBottom: "1px solid #e5e7eb" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.line_items.filter(i => i.description).map((item, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "6px 8px" }}>{item.description}</td>
                      <td style={{ padding: "6px 8px" }}>{item.quantity}</td>
                      <td style={{ padding: "6px 8px" }}>{item.unit_price}</td>
                      <td style={{ padding: "6px 8px", fontWeight: 600 }}>{item.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: "12px 0" }} />
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <div style={{ minWidth: 200 }}>
              <Field label="Subtotal" value={data.subtotal} />
              <Field label="Tax" value={data.tax} />
              <Field label="Discount" value={data.discount} />
              {data.total && (
                <div style={{ borderTop: "2px solid #e5e7eb", paddingTop: 8, marginTop: 8 }}>
                  <span style={{ fontWeight: 700, fontSize: 15 }}>Total: </span>
                  <span style={{ fontWeight: 700, fontSize: 15, color: "#6366f1" }}>{data.total}</span>
                </div>
              )}
            </div>
          </div>

          {data.notes && (
            <>
              <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: "12px 0" }} />
              <Field label="Notes" value={data.notes} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
