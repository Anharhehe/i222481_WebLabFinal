import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useDashboard }   from "../context/DashboardContext";
import KpiCard            from "../components/KpiCard";
import TimelineFilter     from "../components/TimelineFilter";

/* ─── KPI icon SVGs ─────────────────────────────────────────── */
const VisitorsIcon = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const PageviewsIcon = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const BounceIcon = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
  </svg>
);

const ClockIcon = ({ color }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

/* ─── Static KPI data ────────────────────────────────────────── */
const KPI_DATA = [
  { label: "Unique Visitors", value: "24,512", change: "12.5%", changeType: "positive", icon: VisitorsIcon,  color: "#6366f1" },
  { label: "Total Pageviews", value: "98,340", change: "8.2%",  changeType: "positive", icon: PageviewsIcon, color: "#3b82f6" },
  { label: "Bounce Rate",     value: "42.3%",  change: "2.1%",  changeType: "negative", icon: BounceIcon,    color: "#f59e0b" },
  { label: "Visit Duration",  value: "3m 41s", change: "0.5%",  changeType: "positive", icon: ClockIcon,     color: "#10b981" },
];

/* ─── Mock data generator ────────────────────────────────────── */
const RANGE_LABELS = {
  "12m": ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  "7d":  ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],
  "30d": Array.from({ length: 30 }, (_, i) => `${i + 1}`),
  "24h": Array.from({ length: 24 }, (_, i) => `${i}h`),
};

function generateMockData(range) {
  return RANGE_LABELS[range].map((label) => ({
    label,
    visitors:    Math.floor(Math.random() * 5000) + 1000,
    activeUsers: Math.floor(Math.random() * 300)  + 50,
  }));
}

/* ─── Custom recharts tooltip ────────────────────────────────── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1a1d2e", border: "1px solid #252838",
      borderRadius: 8, padding: "10px 14px", fontSize: 13,
    }}>
      <p style={{ color: "#8b909e", marginBottom: 6, fontWeight: 500 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600, margin: "2px 0" }}>
          {p.name}: <span style={{ color: "#f1f5f9" }}>{Number(p.value).toLocaleString()}</span>
        </p>
      ))}
    </div>
  );
}

/* ─── Price tier helper ──────────────────────────────────────── */
function priceTier(price) {
  if (price < 20)  return { label: "Budget",  color: "#3b82f6", bg: "rgba(59,130,246,0.12)" };
  if (price < 100) return { label: "Mid",     color: "#f59e0b", bg: "rgba(245,158,11,0.12)" };
  return              { label: "Premium", color: "#10b981", bg: "rgba(16,185,129,0.12)" };
}

/* ═══════════════════════════════════════════════════════════════ */
export default function Analytics() {
  const { timeRange, setSelectedProductId } = useDashboard();
  const [chartData, setChartData] = useState(() => generateMockData("30d"));
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const navigate = useNavigate();

  /* Re-generate charts whenever timeRange changes in context */
  useEffect(() => {
    setChartData(generateMockData(timeRange));
  }, [timeRange]);

  /* Fetch 7 products for the orders table */
  useEffect(() => {
    fetch("https://dummyjson.com/products?limit=7")
      .then((r) => r.json())
      .then((d) => { setOrders(d.products); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleRowClick = (product) => {
    setSelectedProductId(product.id);              // write to global context
    navigate(`/products/${product.id}/edit`);      // deep-link navigation
  };

  return (
    <div>
      {/* ── Page Header ────────────────────────────────────── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Analytics Overview</h1>
          <p style={s.pageSubtitle}>
            Track key metrics and performance indicators across your platform
          </p>
        </div>
        <TimelineFilter />
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {KPI_DATA.map((k) => <KpiCard key={k.label} {...k} />)}
      </div>

      {/* ── Charts ─────────────────────────────────────────── */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Visitor Traffic – Bar Chart */}
        <div className="card">
          <div style={s.chartHeader}>
            <div>
              <p style={s.chartTitle}>Visitor Traffic</p>
              <p style={s.chartSub}>Sessions over selected period</p>
            </div>
            <span style={s.liveIndicator}>
              <span style={s.liveDot} />
              LIVE
            </span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <BarChart data={chartData} barSize={chartData.length > 14 ? 5 : 9}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2133" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#555b6e", fontSize: 11 }}
                axisLine={false} tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "#555b6e", fontSize: 11 }}
                axisLine={false} tickLine={false}
                tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(99,102,241,0.06)" }} />
              <Bar dataKey="visitors" name="Visitors" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Active Users – Line Chart */}
        <div className="card">
          <div style={s.chartHeader}>
            <div>
              <p style={s.chartTitle}>Active Users</p>
              <p style={s.chartSub}>Real-time user activity trend</p>
            </div>
            <span style={s.liveIndicator}>
              <span style={s.liveDot} />
              LIVE
            </span>
          </div>
          <ResponsiveContainer width="100%" height={230}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2133" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#555b6e", fontSize: 11 }}
                axisLine={false} tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "#555b6e", fontSize: 11 }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone" dataKey="activeUsers" name="Active Users"
                stroke="#10b981" strokeWidth={2} dot={false}
                activeDot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Orders / Products Table ─────────────────────────── */}
      <div className="card">
        <div style={{ ...s.chartHeader, marginBottom: 20 }}>
          <div>
            <p style={s.chartTitle}>Recent Orders</p>
            <p style={s.chartSub}>Click any row to view and edit product details</p>
          </div>
          <span style={s.rowCount}>{orders.length} items</span>
        </div>

        {loading ? (
          <div style={s.loading}>
            <div style={s.spinner} />
            <span>Fetching products…</span>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {["#", "Product", "Category", "Price", "Stock", "Tier", ""].map((h, i) => (
                    <th key={i} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((p) => {
                  const tier = priceTier(p.price);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => handleRowClick(p)}
                      style={s.tr}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={s.td}>
                        <span style={{ color: "var(--text-muted)", fontSize: 12 }}>#{p.id}</span>
                      </td>
                      <td style={s.td}>
                        <div style={s.productCell}>
                          <img
                            src={p.thumbnail}
                            alt={p.title}
                            style={s.thumb}
                            onError={(e) => (e.target.style.display = "none")}
                          />
                          <span style={{ color: "var(--accent)", fontWeight: 500 }}>{p.title}</span>
                        </div>
                      </td>
                      <td style={s.td}>
                        <span style={{ color: "var(--text-secondary)", textTransform: "capitalize" }}>
                          {p.category}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                          ${p.price.toFixed(2)}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{ color: p.stock < 20 ? "#ef4444" : "#10b981", fontWeight: 500 }}>
                          {p.stock} units
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={{ ...s.badge, color: tier.color, background: tier.bg }}>
                          {tier.label}
                        </span>
                      </td>
                      <td style={s.td}>
                        <span style={s.arrowCell}><ArrowRightIcon /></span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const s = {
  pageHeader: {
    display: "flex", alignItems: "flex-start",
    justifyContent: "space-between", marginBottom: 28, gap: 16,
    flexWrap: "wrap",
  },
  pageTitle: {
    fontSize: 22, fontWeight: 700,
    color: "var(--text-primary)", letterSpacing: "-0.3px",
  },
  pageSubtitle: { fontSize: 13, color: "var(--text-secondary)", marginTop: 4 },

  chartHeader: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 },
  chartTitle:  { fontSize: 15, fontWeight: 600, color: "var(--text-primary)" },
  chartSub:    { fontSize: 12, color: "var(--text-secondary)", marginTop: 3 },

  liveIndicator: {
    display: "flex", alignItems: "center", gap: 5,
    fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
    color: "#10b981", background: "rgba(16,185,129,0.1)",
    padding: "4px 8px", borderRadius: 20,
  },
  liveDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: "#10b981",
    boxShadow: "0 0 0 2px rgba(16,185,129,0.3)",
  },
  rowCount: {
    fontSize: 12, color: "var(--text-muted)",
    background: "var(--bg-hover)", padding: "4px 10px",
    borderRadius: 20, border: "1px solid var(--border)",
  },

  loading: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: 10, padding: 40, color: "var(--text-muted)", fontSize: 14,
  },
  spinner: {
    width: 20, height: 20, borderRadius: "50%",
    border: "2px solid var(--border)",
    borderTopColor: "var(--accent)",
    animation: "spin 0.7s linear infinite",
  },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: {
    textAlign: "left", padding: "10px 14px",
    color: "var(--text-muted)", fontWeight: 500,
    fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em",
    borderBottom: "1px solid var(--border)",
  },
  tr: { cursor: "pointer", transition: "background 0.1s ease" },
  td: { padding: "13px 14px", borderBottom: "1px solid var(--border-soft)", color: "var(--text-primary)" },

  productCell: { display: "flex", alignItems: "center", gap: 10 },
  thumb: { width: 32, height: 32, borderRadius: 6, objectFit: "cover", background: "#1e2133" },

  badge: {
    display: "inline-flex", alignItems: "center",
    padding: "3px 10px", borderRadius: 20,
    fontSize: 12, fontWeight: 500,
  },
  arrowCell: { color: "var(--text-muted)", display: "flex", justifyContent: "flex-end" },
};
