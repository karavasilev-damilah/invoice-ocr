import { apiConfig } from "../config/api";
import type { UsageInfo } from "../api/extract";
import StatBox from "./StatBox";

interface UsagePanelProps {
  usage: UsageInfo;
}

export default function UsagePanel({ usage }: UsagePanelProps) {
  const inputCost = ((usage.input_tokens / 1_000_000) * apiConfig.pricing.inputPerMillion).toFixed(5);
  const outputCost = ((usage.output_tokens / 1_000_000) * apiConfig.pricing.outputPerMillion).toFixed(5);
  const totalCost = (parseFloat(inputCost) + parseFloat(outputCost)).toFixed(5);

  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        padding: 20,
        marginBottom: 24,
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--text-muted)",
          marginBottom: 14,
        }}
      >
        API Usage
      </div>
      <div
        style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}
      >
        <StatBox label="Input" value={usage.input_tokens} sub="image + prompt" color="var(--accent)" />
        <StatBox label="Output" value={usage.output_tokens} sub="JSON response" color="#60a5fa" />
        <StatBox label="Total" value={usage.input_tokens + usage.output_tokens} sub="combined" color="#a78bfa" />
        <StatBox label="Latency" value={`${usage.elapsed}s`} sub="end-to-end" color="var(--success)" />
      </div>
      <div
        style={{
          background: "var(--bg-surface)",
          borderRadius: "var(--radius)",
          padding: "12px 16px",
          fontSize: 13,
          color: "var(--text-secondary)",
          display: "flex",
          gap: 24,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span>
          In: <strong style={{ color: "var(--text-primary)" }}>${inputCost}</strong>
        </span>
        <span>
          Out: <strong style={{ color: "var(--text-primary)" }}>${outputCost}</strong>
        </span>
        <span>
          Total:{" "}
          <strong style={{ color: "var(--accent)" }}>${totalCost}</strong>
        </span>
        <span style={{ color: "var(--text-muted)", fontSize: 12 }}>
          {apiConfig.model} &middot; ${apiConfig.pricing.inputPerMillion}/M in &middot; ${apiConfig.pricing.outputPerMillion}/M out
        </span>
      </div>
    </div>
  );
}
