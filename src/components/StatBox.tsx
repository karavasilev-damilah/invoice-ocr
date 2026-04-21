interface StatBoxProps {
  label: string;
  value: string | number | undefined;
  sub?: string;
  color?: string;
}

export default function StatBox({ label, value, sub, color = "var(--accent)" }: StatBoxProps) {
  const displayValue =
    typeof value === "number" ? value.toLocaleString() : value ?? "\u2014";

  return (
    <div
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "14px 18px",
        flex: 1,
        minWidth: 130,
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontSize: 24,
          fontWeight: 400,
          color,
          letterSpacing: "-0.02em",
        }}
      >
        {displayValue}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
          {sub}
        </div>
      )}
    </div>
  );
}
