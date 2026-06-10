import { useDashboard } from "../context/DashboardContext";

const RANGES = [
  { id: "24h", label: "24H" },
  { id: "7d",  label: "7D"  },
  { id: "30d", label: "30D" },
  { id: "12m", label: "12M" },
];

export default function TimelineFilter({ onChange }) {
  const { timeRange, setTimeRange } = useDashboard();

  const handle = (id) => {
    setTimeRange(id);
    onChange?.(id);
  };

  return (
    <div style={s.wrap}>
      {RANGES.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => handle(id)}
          style={{
            ...s.btn,
            ...(timeRange === id ? s.active : {}),
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const s = {
  wrap: {
    display: "flex",
    background: "var(--bg-secondary)",
    border: "1px solid var(--border)",
    borderRadius: 8, padding: 3, gap: 2,
  },
  btn: {
    padding: "6px 14px", border: "none",
    background: "transparent",
    color: "var(--text-secondary)",
    fontSize: 13, fontWeight: 500,
    borderRadius: 6, cursor: "pointer",
    transition: "all 0.15s ease",
  },
  active: {
    background: "var(--accent)",
    color: "#fff",
  },
};
