interface FieldProps {
  label: string;
  value: string | undefined;
}

export default function Field({ label, value }: FieldProps) {
  if (!value) return null;
  return (
    <div style={{ marginBottom: 12 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: "var(--text-muted)",
        }}
      >
        {label}
      </span>
      <div
        style={{
          fontSize: 14,
          marginTop: 3,
          color: "var(--text-primary)",
          lineHeight: 1.45,
        }}
      >
        {value}
      </div>
    </div>
  );
}
