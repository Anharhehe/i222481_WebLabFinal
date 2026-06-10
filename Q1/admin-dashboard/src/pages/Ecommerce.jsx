import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { useDashboard } from "../context/DashboardContext";

/* ─── Icons ─────────────────────────────────────────────────── */
const MonitorIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);
const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="2" width="14" height="20" rx="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </svg>
);
const TabletIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <line x1="12" y1="18" x2="12.01" y2="18" />
  </svg>
);
const AlertIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);
const ClockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);
const TrendUpIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

/* ─── Static data ────────────────────────────────────────────── */
const DEVICE_DATA = [
  { name: "Desktop", value: 54, fill: "#6366f1" },
  { name: "Mobile",  value: 33, fill: "#06b6d4" },
  { name: "Tablet",  value: 13, fill: "#f59e0b" },
];

const DEVICE_ICONS = { Desktop: MonitorIcon, Mobile: PhoneIcon, Tablet: TabletIcon };

const RANGE_LABELS = {
  "7d":  "last 7 days",
  "30d": "last 30 days",
  "12m": "last 12 months",
  "24h": "last 24 hours",
};

const BANNER_COLORS = {
  "7d":  { bg: "rgba(99,102,241,0.1)", border: "rgba(99,102,241,0.3)", text: "#a5b4fc", icon: <AlertIcon /> },
  "30d": { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.25)", text: "#6ee7b7", icon: <ClockIcon /> },
  "12m": { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.25)", text: "#fcd34d", icon: <TrendUpIcon /> },
  "24h": { bg: "rgba(59,130,246,0.08)", border: "rgba(59,130,246,0.25)", text: "#93c5fd", icon: <AlertIcon /> },
};

/* ─── Custom tooltip ─────────────────────────────────────────── */
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={s.tooltip}>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || "#f1f5f9", fontWeight: 600, margin: "2px 0", fontSize: 13 }}>
          {p.name}: <span style={{ color: "#f1f5f9" }}>{
            typeof p.value === "number" && p.value > 999
              ? `$${p.value.toLocaleString()}`
              : p.value
          }</span>
        </p>
      ))}
    </div>
  );
}

/* ─── Custom pie label ───────────────────────────────────────── */
function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
export default function Ecommerce() {
  const navigate                       = useNavigate();
  const { productsList, timeRange }    = useDashboard();   // ← reads live from context

  /* ── Category performance — derived from global productsList ── */
  const categoryStats = useMemo(() => {
    const acc = {};
    productsList.forEach((p) => {
      if (!acc[p.category]) acc[p.category] = { category: p.category, totalStock: 0, totalValue: 0, count: 0 };
      acc[p.category].totalStock += p.stock;
      acc[p.category].totalValue += p.price * p.stock;
      acc[p.category].count      += 1;
    });
    return Object.values(acc)
      .sort((a, b) => b.totalValue - a.totalValue)
      .slice(0, 10); // top 10 categories
  }, [productsList]);  // re-computes automatically when products change

  const banner = BANNER_COLORS[timeRange];

  return (
    <div>
      {/* ── Page header ──────────────────────────────────────── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>E-Commerce Insights</h1>
          <p style={s.pageSub}>
            Derived from {productsList.length} products in global context — updates on every edit
          </p>
        </div>
      </div>

      {/* ── Time range banner ────────────────────────────────── */}
      <div style={{ ...s.banner, background: banner.bg, borderColor: banner.border }}>
        <span style={{ color: banner.text, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "flex" }}>{banner.icon}</span>
          Displaying insights optimized for the <strong style={{ margin: "0 4px" }}>{RANGE_LABELS[timeRange]}</strong>
          — change the timeline on Analytics to update this banner.
        </span>
        <button style={s.bannerBtn} onClick={() => navigate("/analytics")}>
          Go to Analytics
        </button>
      </div>

      {/* ── No products fallback ─────────────────────────────── */}
      {productsList.length === 0 && (
        <div style={s.emptyCard}>
          <p style={{ color: "#555b6e", fontSize: 14 }}>
            No products in context yet. Visit the{" "}
            <span
              style={{ color: "#6366f1", cursor: "pointer", textDecoration: "underline" }}
              onClick={() => navigate("/products")}
            >
              Products page
            </span>{" "}
            first to load the catalogue.
          </p>
        </div>
      )}

      {productsList.length > 0 && (
        <>
          {/* ── Row 1 — Pie + Device legend ──────────────────── */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            {/* Pie chart */}
            <div className="card">
              <p style={s.chartTitle}>Sessions by Device</p>
              <p style={s.chartSub}>Traffic breakdown across device types</p>
              <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <ResponsiveContainer width={220} height={220}>
                  <PieChart>
                    <Pie
                      data={DEVICE_DATA}
                      cx="50%" cy="50%"
                      innerRadius={55} outerRadius={95}
                      dataKey="value"
                      labelLine={false}
                      label={<PieLabel />}
                    >
                      {DEVICE_DATA.map((d, i) => (
                        <Cell key={i} fill={d.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div style={s.deviceLegend}>
                  {DEVICE_DATA.map((d) => {
                    const Icon = DEVICE_ICONS[d.name];
                    return (
                      <div key={d.name} style={s.deviceRow}>
                        <div style={{ ...s.deviceIcon, background: d.fill + "22", color: d.fill }}>
                          <Icon />
                        </div>
                        <div>
                          <p style={s.deviceName}>{d.name}</p>
                          <p style={s.deviceValue}>{d.value}% of sessions</p>
                        </div>
                        <div style={{ marginLeft: "auto" }}>
                          <div style={s.barTrack}>
                            <div style={{ ...s.barFill, width: `${d.value}%`, background: d.fill }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Summary stats */}
            <div className="card">
              <p style={s.chartTitle}>Catalogue Summary</p>
              <p style={s.chartSub}>Aggregated from global product context</p>
              <div style={s.summaryGrid}>
                {[
                  {
                    label: "Total Products",
                    value: productsList.length.toLocaleString(),
                    color: "#6366f1",
                  },
                  {
                    label: "Total Categories",
                    value: categoryStats.length.toLocaleString(),
                    color: "#06b6d4",
                  },
                  {
                    label: "Total Stock",
                    value: productsList.reduce((s, p) => s + p.stock, 0).toLocaleString(),
                    color: "#10b981",
                  },
                  {
                    label: "Catalogue Value",
                    value: "$" + productsList
                      .reduce((s, p) => s + p.price * p.stock, 0)
                      .toLocaleString(undefined, { maximumFractionDigits: 0 }),
                    color: "#f59e0b",
                  },
                ].map(({ label, value, color }) => (
                  <div key={label} style={s.summaryCard}>
                    <p style={{ ...s.summaryValue, color }}>{value}</p>
                    <p style={s.summaryLabel}>{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Row 2 — Category bar chart ────────────────────── */}
          <div className="card">
            <p style={s.chartTitle}>Category Performance</p>
            <p style={s.chartSub}>
              Total inventory value by category (price × stock) — live from context, updates on product edit
            </p>
            {categoryStats.length === 0 ? (
              <p style={{ color: "#555b6e", padding: "40px 0", textAlign: "center" }}>
                No category data available.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={categoryStats}
                  layout="vertical"
                  barSize={14}
                  margin={{ left: 10, right: 20, top: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2133" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fill: "#555b6e", fontSize: 11 }}
                    axisLine={false} tickLine={false}
                    tickFormatter={(v) => v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    tick={{ fill: "#8b909e", fontSize: 11 }}
                    axisLine={false} tickLine={false}
                    width={110}
                    tickFormatter={(v) =>
                      v.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
                    }
                  />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "rgba(99,102,241,0.06)" }}
                  />
                  <Bar dataKey="totalValue" name="Inventory Value" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="totalStock" name="Total Stock"     fill="#06b6d4" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const s = {
  pageHeader: {
    display: "flex", alignItems: "flex-start",
    justifyContent: "space-between", marginBottom: 20,
  },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.3px" },
  pageSub:   { fontSize: 13, color: "#8b909e", marginTop: 4 },

  banner: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    flexWrap: "wrap", gap: 12,
    border: "1px solid", borderRadius: 10,
    padding: "12px 18px", marginBottom: 24,
    fontSize: 13, fontWeight: 500,
  },
  bannerBtn: {
    background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
    color: "#f1f5f9", fontSize: 12, fontWeight: 500,
    padding: "5px 12px", borderRadius: 6, cursor: "pointer",
    flexShrink: 0,
  },

  emptyCard: {
    background: "#1a1d2e", border: "1px solid #252838",
    borderRadius: 12, padding: "40px 24px", textAlign: "center",
    marginBottom: 24,
  },

  tooltip: {
    background: "#1a1d2e", border: "1px solid #252838",
    borderRadius: 8, padding: "10px 14px",
  },

  chartTitle: { fontSize: 15, fontWeight: 600, color: "#f1f5f9" },
  chartSub:   { fontSize: 12, color: "#8b909e", marginTop: 3, marginBottom: 20 },

  /* Device legend */
  deviceLegend: { flex: 1, display: "flex", flexDirection: "column", gap: 14, minWidth: 180 },
  deviceRow: { display: "flex", alignItems: "center", gap: 12 },
  deviceIcon: {
    width: 34, height: 34, borderRadius: 8,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  deviceName:  { fontSize: 13, fontWeight: 600, color: "#f1f5f9" },
  deviceValue: { fontSize: 11, color: "#8b909e", marginTop: 1 },
  barTrack: { width: 80, height: 4, background: "#252838", borderRadius: 4, overflow: "hidden" },
  barFill:  { height: "100%", borderRadius: 4, transition: "width 0.4s ease" },

  /* Summary grid */
  summaryGrid: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 8,
  },
  summaryCard: {
    background: "#111320", border: "1px solid #1e2133",
    borderRadius: 10, padding: "16px 18px",
  },
  summaryValue: { fontSize: 22, fontWeight: 700, letterSpacing: "-0.4px", marginBottom: 4 },
  summaryLabel: { fontSize: 12, color: "#8b909e" },
};
