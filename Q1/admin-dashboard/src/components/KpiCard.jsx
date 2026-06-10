export default function KpiCard({ label, value, change, changeType, icon: Icon, color }) {
  const variants = {
    positive: { text: "#10b981", bg: "rgba(16,185,129,0.10)", arrow: "↑" },
    negative: { text: "#ef4444", bg: "rgba(239,68,68,0.10)",  arrow: "↓" },
    neutral:  { text: "#8b909e", bg: "rgba(139,144,158,0.10)", arrow: "—" },
  };
  const v = variants[changeType] ?? variants.neutral;

  return (
    <div style={s.card}>
      <div style={s.header}>
        <span style={s.label}>{label}</span>
        <div style={{ ...s.iconBox, background: color + "22" }}>
          <Icon color={color} />
        </div>
      </div>
      <div style={s.value}>{value}</div>
      {change && (
        <div style={s.footer}>
          <span style={{ ...s.badge, color: v.text, background: v.bg }}>
            {v.arrow} {change}
          </span>
          <span style={s.period}>vs last period</span>
        </div>
      )}
    </div>
  );
}

const s = {
  card: {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: 12, padding: "20px 22px",
    transition: "border-color 0.15s ease",
  },
  header: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between", marginBottom: 14,
  },
  label: { fontSize: 13, color: "var(--text-secondary)", fontWeight: 500 },
  iconBox: {
    width: 36, height: 36, borderRadius: 8,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  value: {
    fontSize: 26, fontWeight: 700,
    color: "var(--text-primary)", letterSpacing: "-0.5px",
    marginBottom: 10,
  },
  footer: { display: "flex", alignItems: "center", gap: 8 },
  badge: {
    fontSize: 12, fontWeight: 500,
    padding: "2px 9px", borderRadius: 20,
  },
  period: { fontSize: 12, color: "var(--text-muted)" },
};
