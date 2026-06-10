import { NavLink } from "react-router-dom";

/* ─── SVG Icons ─────────────────────────────────────────────── */
const AnalyticsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4"  />
    <line x1="6"  y1="20" x2="6"  y2="14" />
  </svg>
);

const ProductsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3"  y="3"  width="7" height="7" rx="1" />
    <rect x="14" y="3"  width="7" height="7" rx="1" />
    <rect x="3"  y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const AddIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <line x1="8"  y1="12" x2="16" y2="12" />
  </svg>
);

const EcomIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 01-8 0" />
  </svg>
);

const LogisticsIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1" />
    <path d="M16 8h4l3 3v5h-7V8z" />
    <circle cx="5.5"  cy="18.5" r="2.5" />
    <circle cx="18.5" cy="18.5" r="2.5" />
  </svg>
);

const BoltIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="white" stroke="none" />
  </svg>
);

/* ─── Nav items ─────────────────────────────────────────────── */
const NAV_ITEMS = [
  { path: "/analytics",   label: "Analytics",   Icon: AnalyticsIcon },
  { path: "/products",    label: "Products",    Icon: ProductsIcon  },
  { path: "/add-product", label: "Add Product", Icon: AddIcon       },
  { path: "/ecommerce",   label: "E-Commerce",  Icon: EcomIcon      },
  { path: "/logistics",   label: "Logistics",   Icon: LogisticsIcon },
];

/* ─── Component ─────────────────────────────────────────────── */
export default function Navbar() {
  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logoRow}>
        <div style={styles.logoMark}>
          <BoltIcon />
        </div>
        <span style={styles.logoText}>AdminPro</span>
      </div>

      {/* Section label */}
      <span style={styles.sectionLabel}>MAIN MENU</span>

      {/* Nav links */}
      <nav style={styles.nav}>
        {NAV_ITEMS.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            <span className="nav-icon"><Icon /></span>
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer user block */}
      <div style={styles.footer}>
        <div style={styles.avatar}>A</div>
        <div>
          <div style={styles.userName}>Admin User</div>
          <div style={styles.userRole}>Super Admin</div>
        </div>
      </div>
    </aside>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const styles = {
  sidebar: {
    position: "fixed", top: 0, left: 0,
    width: "var(--sidebar-width)", height: "100vh",
    background: "var(--bg-secondary)",
    borderRight: "1px solid var(--border-soft)",
    display: "flex", flexDirection: "column",
    zIndex: 100, overflowY: "auto",
  },
  logoRow: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "24px 20px 20px",
    borderBottom: "1px solid var(--border-soft)",
    flexShrink: 0,
  },
  logoMark: {
    width: 34, height: 34,
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    borderRadius: 8,
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  logoText: {
    fontSize: 16, fontWeight: 700,
    color: "var(--text-primary)", letterSpacing: "-0.3px",
  },
  sectionLabel: {
    fontSize: 10, fontWeight: 600, letterSpacing: "0.1em",
    color: "var(--text-muted)",
    padding: "20px 20px 8px",
    textTransform: "uppercase",
    flexShrink: 0,
  },
  nav: {
    flex: 1, padding: "0 12px",
    display: "flex", flexDirection: "column", gap: 2,
  },
  footer: {
    display: "flex", alignItems: "center", gap: 10,
    padding: 16, borderTop: "1px solid var(--border-soft)",
    flexShrink: 0,
  },
  avatar: {
    width: 34, height: 34, borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#fff", fontSize: 13, fontWeight: 600, flexShrink: 0,
  },
  userName: { fontSize: 13, fontWeight: 600, color: "var(--text-primary)" },
  userRole: { fontSize: 11, color: "var(--text-muted)", marginTop: 1 },
};
