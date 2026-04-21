import { useState } from "react";
import type { InvoiceData } from "../api/extract";
import Field from "./Field";

interface ExtractedDataProps {
  data: InvoiceData;
}

export default function ExtractedData({ data }: ExtractedDataProps) {
  const [copied, setCopied] = useState(false);

  const copyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const confidenceColor =
    data.confidence === "high"
      ? "var(--success)"
      : data.confidence === "medium"
        ? "var(--warning)"
        : "var(--danger)";

  const confidenceBg =
    data.confidence === "high"
      ? "var(--success-bg)"
      : data.confidence === "medium"
        ? "var(--warning-bg)"
        : "var(--danger-bg)";

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: 24,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 20,
            fontWeight: 400,
            margin: 0,
            color: "var(--text-primary)",
          }}
        >
          Extracted Data
        </h2>
        <button
          onClick={copyJSON}
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: "6px 14px",
            borderRadius: 8,
            border: "1px solid var(--border-light)",
            background: copied ? "var(--accent-glow)" : "var(--bg-surface)",
            color: copied ? "var(--accent)" : "var(--text-secondary)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            fontFamily: "var(--font-body)",
          }}
        >
          {copied ? "Copied!" : "Copy JSON"}
        </button>
      </div>

      {/* Confidence badge */}
      {data.confidence && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
            padding: "6px 14px",
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            background: confidenceBg,
            color: confidenceColor,
            border: `1px solid ${confidenceColor}22`,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: confidenceColor,
            }}
          />
          {data.confidence.toUpperCase()} confidence
          {data.confidence_notes ? ` \u2014 ${data.confidence_notes}` : ""}
        </div>
      )}

      {/* Vendor / Bill To grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "0 40px",
        }}
      >
        <div>
          <h3
            style={{
              fontSize: 11,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--accent)",
              marginBottom: 12,
              marginTop: 0,
            }}
          >
            Vendor
          </h3>
          <Field label="Name" value={data.vendor_name} />
          <Field label="Address" value={data.vendor_address} />
          <Field label="Email" value={data.vendor_email} />
          <Field label="Phone" value={data.vendor_phone} />
        </div>
        <div>
          <h3
            style={{
              fontSize: 11,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--accent)",
              marginBottom: 12,
              marginTop: 0,
            }}
          >
            Bill To
          </h3>
          <Field label="Name" value={data.bill_to_name} />
          <Field label="Address" value={data.bill_to_address} />
          <Field label="Email" value={data.bill_to_email} />
        </div>
      </div>

      {/* Divider */}
      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--border)",
          margin: "16px 0",
        }}
      />

      {/* Invoice details */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "0 32px",
        }}
      >
        <Field label="Invoice #" value={data.invoice_number} />
        <Field label="Invoice Date" value={data.invoice_date} />
        <Field label="Due Date" value={data.due_date} />
        <Field label="Payment Terms" value={data.payment_terms} />
      </div>

      {/* Line items */}
      {data.line_items?.some((i) => i.description) && (
        <>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid var(--border)",
              margin: "16px 0",
            }}
          />
          <h3
            style={{
              fontSize: 11,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              color: "var(--accent)",
              marginBottom: 12,
            }}
          >
            Line Items
          </h3>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: 13,
              }}
            >
              <thead>
                <tr>
                  {["Description", "Qty", "Unit Price", "Amount"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 12px",
                        textAlign: "left",
                        color: "var(--text-muted)",
                        fontWeight: 600,
                        fontSize: 11,
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        borderBottom: "1px solid var(--border)",
                        background: "var(--bg-surface)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.line_items
                  .filter((i) => i.description)
                  .map((item, i) => (
                    <tr
                      key={i}
                      style={{
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      <td
                        style={{
                          padding: "10px 12px",
                          color: "var(--text-primary)",
                        }}
                      >
                        {item.description}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {item.quantity}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {item.unit_price}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {item.amount}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Totals */}
      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--border)",
          margin: "16px 0",
        }}
      />
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ minWidth: 220 }}>
          <Field label="Subtotal" value={data.subtotal} />
          <Field label="Tax" value={data.tax} />
          <Field label="Discount" value={data.discount} />
          {data.total && (
            <div
              style={{
                borderTop: "2px solid var(--accent-dim)",
                paddingTop: 10,
                marginTop: 10,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 16,
                  color: "var(--text-secondary)",
                }}
              >
                Total
              </span>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: 24,
                  color: "var(--accent)",
                  letterSpacing: "-0.02em",
                }}
              >
                {data.total}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {data.notes && (
        <>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid var(--border)",
              margin: "16px 0",
            }}
          />
          <Field label="Notes" value={data.notes} />
        </>
      )}
    </div>
  );
}
