import { useState } from "react";
import { useDashboard } from "../context/DashboardContext";

/* ─── Hardcoded shipment data ────────────────────────────────── */
const SHIPMENTS = [
  { id: "SHP-001", carrier: "FedEx",   status: "delivered",  destination: "New York, NY",    eta: "Jun 5",  weight: "2.3 kg", tracking: "FX847291034" },
  { id: "SHP-002", carrier: "DHL",     status: "in-transit", destination: "Chicago, IL",     eta: "Jun 12", weight: "1.1 kg", tracking: "DH193847261" },
  { id: "SHP-003", carrier: "UPS",     status: "delayed",    destination: "Los Angeles, CA", eta: "Jun 15", weight: "4.7 kg", tracking: "UP039182746" },
  { id: "SHP-004", carrier: "FedEx",   status: "in-transit", destination: "Houston, TX",     eta: "Jun 11", weight: "0.9 kg", tracking: "FX928374650" },
  { id: "SHP-005", carrier: "USPS",    status: "delivered",  destination: "Phoenix, AZ",     eta: "Jun 6",  weight: "3.2 kg", tracking: "US748291036" },
  { id: "SHP-006", carrier: "DHL",     status: "delayed",    destination: "Philadelphia, PA", eta: "Jun 18", weight: "5.5 kg", tracking: "DH837462910" },
  { id: "SHP-007", carrier: "UPS",     status: "delivered",  destination: "San Antonio, TX", eta: "Jun 7",  weight: "2.0 kg", tracking: "UP183746291" },
  { id: "SHP-008", carrier: "FedEx",   status: "in-transit", destination: "San Diego, CA",   eta: "Jun 13", weight: "1.8 kg", tracking: "FX374629108" },
  { id: "SHP-009", carrier: "USPS",    status: "delayed",    destination: "Dallas, TX",      eta: "Jun 20", weight: "3.9 kg", tracking: "US629183741" },
  { id: "SHP-010", carrier: "DHL",     status: "in-transit", destination: "San Jose, CA",    eta: "Jun 14", weight: "0.7 kg", tracking: "DH091837462" },
  { id: "SHP-011", carrier: "UPS",     status: "delivered",  destination: "Austin, TX",      eta: "Jun 4",  weight: "6.1 kg", tracking: "UP746291837" },
  { id: "SHP-012", carrier: "FedEx",   status: "delayed",    destination: "Jacksonville, FL", eta: "Jun 22", weight: "2.6 kg", tracking: "FX182937465" },
];

/* ─── Status config ──────────────────────────────────────────── */
const STATUS_CONFIG = {
  delivered:  { color: "#10b981", bg: "rgba(16,185,129,0.12)",  label: "Delivered"  },
  "in-transit":{ color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  label: "In Transit" },
  delayed:    { color: "#ef4444", bg: "rgba(239,68,68,0.12)",   label: "Delayed"    },
  all:        { color: "#8b909e", bg: "rgba(139,144,158,0.12)", label: "All"        },
};

/* ─── Carrier badge colors ───────────────────────────────────── */
const CARRIER_COLORS = {
  FedEx: { color: "#a78bfa", bg: "rgba(167,139,250,0.12)" },
  DHL:   { color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  },
  UPS:   { color: "#34d399", bg: "rgba(52,211,153,0.12)"  },
  USPS:  { color: "#60a5fa", bg: "rgba(96,165,250,0.12)"  },
};

/* ─── Icons ─────────────────────────────────────────────────── */
const TruckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1" />
    <path d="M16 8h4l3 3v5h-7V8z" />
    <circle cx="5.5" cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);
const CheckCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
const AlertTriangleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9"  x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);
const GridIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3"  y="3"  width="7" height="7" rx="1" />
    <rect x="14" y="3"  width="7" height="7" rx="1" />
    <rect x="3"  y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const STATUS_ICONS = {
  all:          GridIcon,
  "in-transit": TruckIcon,
  delivered:    CheckCircleIcon,
  delayed:      AlertTriangleIcon,
};

/* ─── Count helper ───────────────────────────────────────────── */
function countByStatus(status) {
  if (status === "all") return SHIPMENTS.length;
  return SHIPMENTS.filter((s) => s.status === status).length;
}

/* ═══════════════════════════════════════════════════════════════ */
export default function Logistics() {
  const { logisticFilter, setLogisticFilter } = useDashboard();  // ← global context
  const [activeFilter, setActiveFilter]       = useState(logisticFilter ?? "all");

  const handleFilterClick = (status) => {
    setActiveFilter(status);        // local: narrows the table
    setLogisticFilter(status);      // global: other screens can react
  };

  const filtered = activeFilter === "all"
    ? SHIPMENTS
    : SHIPMENTS.filter((s) => s.status === activeFilter);

  const FILTER_TABS = ["all", "in-transit", "delivered", "delayed"];

  return (
    <div>
      {/* ── Page header ──────────────────────────────────────── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Logistics</h1>
          <p style={s.pageSub}>Shipment tracking matrix — {SHIPMENTS.length} total shipments</p>
        </div>
      </div>

      {/* ── Delayed alert banner ─────────────────────────────── */}
      {activeFilter === "delayed" && (
        <div style={s.delayedBanner}>
          <AlertTriangleIcon />
          <span>
            Showing <strong>{countByStatus("delayed")}</strong> delayed shipments only.
            Click <strong>All</strong> to reset the filter.
          </span>
        </div>
      )}

      {/* ── Filter indicator boxes ───────────────────────────── */}
      <div style={s.filterRow}>
        {FILTER_TABS.map((status) => {
          const cfg  = STATUS_CONFIG[status];
          const Icon = STATUS_ICONS[status];
          const isActive = activeFilter === status;
          return (
            <button
              key={status}
              onClick={() => handleFilterClick(status)}
              style={{
                ...s.filterCard,
                borderColor: isActive ? cfg.color : "#252838",
                background:  isActive ? cfg.bg    : "#1a1d2e",
                boxShadow: isActive ? `0 0 0 2px ${cfg.color}33` : "none",
              }}
            >
              <div style={{ ...s.filterIcon, color: cfg.color, background: cfg.bg }}>
                <Icon />
              </div>
              <div style={s.filterText}>
                <span style={{ ...s.filterCount, color: isActive ? cfg.color : "#f1f5f9" }}>
                  {countByStatus(status)}
                </span>
                <span style={s.filterLabel}>{cfg.label}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Shipments table ──────────────────────────────────── */}
      <div className="card">
        <div style={s.tableHeader}>
          <p style={s.tableTitle}>
            Shipment Details
            {activeFilter !== "all" && (
              <span style={{ ...s.activePill, color: STATUS_CONFIG[activeFilter].color, background: STATUS_CONFIG[activeFilter].bg }}>
                {STATUS_CONFIG[activeFilter].label}
              </span>
            )}
          </p>
          <span style={s.rowCount}>{filtered.length} shipments</span>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={s.table}>
            <thead>
              <tr>
                {["Shipment ID", "Carrier", "Destination", "Status", "ETA", "Weight", "Tracking #"].map((h) => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((shp) => {
                const stCfg = STATUS_CONFIG[shp.status];
                const crCfg = CARRIER_COLORS[shp.carrier] ?? { color: "#8b909e", bg: "rgba(139,144,158,0.1)" };
                return (
                  <tr
                    key={shp.id}
                    style={s.tr}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#222537")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={s.td}>
                      <span style={{ fontFamily: "monospace", color: "#a5b4fc", fontSize: 13 }}>
                        {shp.id}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, color: crCfg.color, background: crCfg.bg }}>
                        {shp.carrier}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{ color: "#f1f5f9" }}>{shp.destination}</span>
                    </td>
                    <td style={s.td}>
                      <span style={{ ...s.badge, color: stCfg.color, background: stCfg.bg }}>
                        {shp.status === "in-transit" ? "In Transit" : stCfg.label}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{
                        color: shp.status === "delayed" ? "#ef4444" : "#8b909e",
                        fontWeight: shp.status === "delayed" ? 600 : 400,
                      }}>
                        {shp.eta}
                        {shp.status === "delayed" && " ⚠"}
                      </span>
                    </td>
                    <td style={s.td}>
                      <span style={{ color: "#8b909e" }}>{shp.weight}</span>
                    </td>
                    <td style={s.td}>
                      <span style={{ fontFamily: "monospace", fontSize: 12, color: "#555b6e" }}>
                        {shp.tracking}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#555b6e", fontSize: 14 }}>
            No shipments match the current filter.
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
    justifyContent: "space-between", marginBottom: 20,
  },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.3px" },
  pageSub:   { fontSize: 13, color: "#8b909e", marginTop: 4 },

  delayedBanner: {
    display: "flex", alignItems: "center", gap: 10,
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 8, padding: "10px 16px",
    color: "#fca5a5", fontSize: 13, marginBottom: 20,
  },

  filterRow: {
    display: "grid", gridTemplateColumns: "repeat(4,1fr)",
    gap: 14, marginBottom: 24,
  },
  filterCard: {
    display: "flex", alignItems: "center", gap: 12,
    padding: "14px 16px", borderRadius: 10,
    border: "1px solid", cursor: "pointer",
    transition: "all 0.15s ease", textAlign: "left",
  },
  filterIcon: {
    width: 36, height: 36, borderRadius: 8,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  filterText:  { display: "flex", flexDirection: "column", gap: 2 },
  filterCount: { fontSize: 20, fontWeight: 700, lineHeight: 1 },
  filterLabel: { fontSize: 11, color: "#8b909e", fontWeight: 500 },

  tableHeader: {
    display: "flex", alignItems: "center",
    justifyContent: "space-between", marginBottom: 18,
  },
  tableTitle: {
    fontSize: 15, fontWeight: 600, color: "#f1f5f9",
    display: "flex", alignItems: "center", gap: 10,
  },
  activePill: {
    fontSize: 11, fontWeight: 600,
    padding: "2px 10px", borderRadius: 20,
  },
  rowCount: {
    fontSize: 12, color: "#555b6e",
    background: "#111320", padding: "4px 10px",
    borderRadius: 20, border: "1px solid #252838",
  },

  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: {
    textAlign: "left", padding: "10px 14px",
    color: "#555b6e", fontWeight: 500,
    fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em",
    borderBottom: "1px solid #252838", whiteSpace: "nowrap",
  },
  tr: { transition: "background 0.1s ease" },
  td: { padding: "13px 14px", borderBottom: "1px solid #1e2133", color: "#f1f5f9" },
  badge: {
    display: "inline-flex", alignItems: "center",
    padding: "3px 10px", borderRadius: 20,
    fontSize: 12, fontWeight: 500, whiteSpace: "nowrap",
  },
};
