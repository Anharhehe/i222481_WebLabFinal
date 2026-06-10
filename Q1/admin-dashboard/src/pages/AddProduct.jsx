import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../context/DashboardContext";

/* ─── Icons ─────────────────────────────────────────────────── */
const ArrowLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const SaveIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ─── Field wrapper ─────────────────────────────────────────── */
function Field({ label, hint, children, required }) {
  return (
    <div style={s.field}>
      <label style={s.label}>
        {label}
        {required && <span style={s.required}>*</span>}
      </label>
      {children}
      {hint && <p style={s.hint}>{hint}</p>}
    </div>
  );
}

const CATEGORIES = [
  "smartphones", "laptops", "fragrances", "skincare",
  "groceries", "home-decoration", "furniture", "tops",
  "womens-dresses", "womens-shoes", "mens-shirts",
  "mens-shoes", "mens-watches", "womens-watches",
  "womens-bags", "womens-jewellery", "sunglasses",
  "automotive", "motorcycle", "lighting",
];

const EMPTY_FORM = { title: "", category: "", price: "", stock: "", description: "", brand: "" };

/* ═══════════════════════════════════════════════════════════════ */
export default function AddProduct() {
  const navigate                        = useNavigate();
  const { setProductsList }             = useDashboard();

  const [form,    setForm]    = useState(EMPTY_FORM);
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState("");

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  /* ── Validation ─────────────────────────────────────────────── */
  const validate = () => {
    if (!form.title.trim())    return "Product title is required.";
    if (!form.category)        return "Please select a category.";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0)
      return "A valid price is required.";
    if (!form.stock || isNaN(Number(form.stock)) || Number(form.stock) < 0)
      return "A valid stock count is required.";
    return null;
  };

  /* ── Submit (POST) ──────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("https://dummyjson.com/products/add", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:       form.title,
          category:    form.category,
          price:       Number(form.price),
          stock:       Number(form.stock),
          description: form.description,
          brand:       form.brand,
        }),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const saved = await res.json();

      /* ── Real-time context sync ── */
      setProductsList((prev) => [{ ...saved, thumbnail: null }, ...prev]);

      setSuccess(true);
      setTimeout(() => navigate("/products"), 1200);
    } catch (err) {
      setError("Failed to save product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  /* ── Reset ──────────────────────────────────────────────────── */
  const handleReset = () => {
    setForm(EMPTY_FORM);
    setError("");
    setSuccess(false);
  };

  return (
    <div style={s.page}>
      {/* ── Back button ─────────────────────────────────────── */}
      <button style={s.backBtn} onClick={() => navigate("/products")}>
        <ArrowLeftIcon /> Back to Products
      </button>

      {/* ── Page header ─────────────────────────────────────── */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={s.pageTitle}>Add New Product</h1>
        <p style={s.pageSub}>
          Fill in the details below. The product will be added to the global store immediately after save.
        </p>
      </div>

      {/* ── Two-column layout ───────────────────────────────── */}
      <div style={s.layout}>
        {/* ── Form card ───────────────────────────────────── */}
        <div className="card" style={{ flex: "1 1 0" }}>
          <p style={s.sectionTitle}>Product Details</p>

          <form onSubmit={handleSubmit}>
            <Field label="Product Title" required>
              <input
                style={s.input}
                value={form.title}
                onChange={set("title")}
                placeholder="e.g. iPhone 15 Pro"
                disabled={saving}
              />
            </Field>

            <Field label="Category" required>
              <select
                style={{ ...s.input, cursor: "pointer" }}
                value={form.category}
                onChange={set("category")}
                disabled={saving}
              >
                <option value="">Select a category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </Field>

            <div style={s.twoCol}>
              <Field label="Price ($)" required>
                <input
                  style={s.input}
                  type="number" min="0" step="0.01"
                  value={form.price}
                  onChange={set("price")}
                  placeholder="0.00"
                  disabled={saving}
                />
              </Field>
              <Field label="Stock (units)" required>
                <input
                  style={s.input}
                  type="number" min="0"
                  value={form.stock}
                  onChange={set("stock")}
                  placeholder="0"
                  disabled={saving}
                />
              </Field>
            </div>

            <Field label="Brand" hint="Optional">
              <input
                style={s.input}
                value={form.brand}
                onChange={set("brand")}
                placeholder="e.g. Apple"
                disabled={saving}
              />
            </Field>

            <Field label="Description" hint="Optional — brief product description">
              <textarea
                style={{ ...s.input, ...s.textarea }}
                value={form.description}
                onChange={set("description")}
                placeholder="Describe the product…"
                disabled={saving}
              />
            </Field>

            {/* Error */}
            {error && <div style={s.errorBox}>{error}</div>}

            {/* Success */}
            {success && (
              <div style={s.successBox}>
                <CheckIcon /> Product added! Redirecting to Products…
              </div>
            )}

            {/* Actions */}
            <div style={s.actions}>
              <button
                type="button"
                style={s.resetBtn}
                onClick={handleReset}
                disabled={saving}
              >
                Reset
              </button>
              <button
                type="button"
                style={s.cancelBtn}
                onClick={() => navigate("/products")}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{ ...s.saveBtn, opacity: saving ? 0.7 : 1 }}
                disabled={saving}
              >
                {saving ? (
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={s.spinner} /> Saving…
                  </span>
                ) : (
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <SaveIcon /> Save Product
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* ── Info sidebar ────────────────────────────────── */}
        <div style={s.sidebar}>
          {/* Live preview */}
          <div className="card" style={{ marginBottom: 16 }}>
            <p style={s.sectionTitle}>Live Preview</p>
            <div style={s.previewCard}>
              <div style={s.previewImgPlaceholder}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                  stroke="#555b6e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <div style={s.previewBody}>
                <p style={s.previewName}>{form.title || "Product name"}</p>
                <p style={s.previewCat}>{form.category || "Category"}</p>
                <div style={s.previewRow}>
                  <span style={s.previewPrice}>
                    {form.price ? `$${Number(form.price).toFixed(2)}` : "$0.00"}
                  </span>
                  <span style={{ ...s.previewStock, color: form.stock < 20 ? "#ef4444" : "#10b981" }}>
                    {form.stock || "0"} units
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* API note */}
          <div className="card">
            <p style={s.sectionTitle}>API Sync</p>
            <div style={s.apiNote}>
              <div style={s.apiRow}>
                <span style={s.method("POST")}>POST</span>
                <code style={s.endpoint}>/products/add</code>
              </div>
              <p style={s.apiDesc}>
                On submit, a POST request is sent to dummyjson.com. The returned product
                is prepended to the global context — the Products grid and Analytics table
                update instantly without a page refresh.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const s = {
  page:      { maxWidth: 1100 },
  backBtn: {
    display: "inline-flex", alignItems: "center", gap: 6,
    background: "none", border: "none", cursor: "pointer",
    color: "#8b909e", fontSize: 13, fontWeight: 500,
    marginBottom: 20, padding: 0,
    transition: "color 0.15s",
  },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.3px" },
  pageSub:   { fontSize: 13, color: "#8b909e", marginTop: 4 },
  sectionTitle: { fontSize: 14, fontWeight: 600, color: "#f1f5f9", marginBottom: 18 },

  layout:  { display: "flex", gap: 20, alignItems: "flex-start", flexWrap: "wrap" },
  sidebar: { width: 280, flexShrink: 0 },

  field:    { display: "flex", flexDirection: "column", gap: 6, marginBottom: 18 },
  label:    { fontSize: 12, fontWeight: 600, color: "#8b909e", textTransform: "uppercase", letterSpacing: "0.05em" },
  required: { color: "#ef4444", marginLeft: 3 },
  hint:     { fontSize: 11, color: "#555b6e", marginTop: 2 },
  input: {
    background: "#111320", border: "1px solid #252838", borderRadius: 8,
    color: "#f1f5f9", fontSize: 14, padding: "10px 12px",
    outline: "none", width: "100%",
    transition: "border-color 0.15s",
  },
  textarea: { resize: "vertical", minHeight: 80 },
  twoCol:   { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },

  errorBox: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: 8, padding: "10px 14px",
    color: "#ef4444", fontSize: 13, marginBottom: 14,
  },
  successBox: {
    background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
    borderRadius: 8, padding: "10px 14px",
    color: "#10b981", fontSize: 13, marginBottom: 14,
    display: "flex", alignItems: "center", gap: 8,
  },

  actions:   { display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4, flexWrap: "wrap" },
  resetBtn: {
    padding: "9px 16px", borderRadius: 8, cursor: "pointer",
    background: "transparent", border: "1px solid #252838",
    color: "#555b6e", fontSize: 14, fontWeight: 500,
  },
  cancelBtn: {
    padding: "9px 16px", borderRadius: 8, cursor: "pointer",
    background: "transparent", border: "1px solid #252838",
    color: "#8b909e", fontSize: 14, fontWeight: 500,
  },
  saveBtn: {
    padding: "9px 20px", borderRadius: 8, cursor: "pointer",
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    border: "none", color: "#fff", fontSize: 14, fontWeight: 600,
    transition: "opacity 0.15s",
  },
  spinner: {
    width: 14, height: 14, borderRadius: "50%",
    border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff",
    display: "inline-block", animation: "spin 0.7s linear infinite",
  },

  /* Preview card */
  previewCard: {
    background: "#111320", border: "1px solid #1e2133",
    borderRadius: 10, overflow: "hidden",
  },
  previewImgPlaceholder: {
    height: 100, background: "#0d0f1a",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  previewBody:  { padding: "10px 12px 14px" },
  previewName:  { fontSize: 13, fontWeight: 600, color: "#f1f5f9", marginBottom: 3, wordBreak: "break-word" },
  previewCat: {
    fontSize: 10, color: "#6366f1", fontWeight: 600,
    textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8,
  },
  previewRow:   { display: "flex", alignItems: "center", justifyContent: "space-between" },
  previewPrice: { fontSize: 15, fontWeight: 700, color: "#f1f5f9" },
  previewStock: { fontSize: 11, fontWeight: 500 },

  /* API note */
  apiNote: { background: "#111320", border: "1px solid #1e2133", borderRadius: 8, padding: 14 },
  apiRow:  { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 },
  method:  (m) => ({
    fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 4,
    background: m === "POST" ? "rgba(16,185,129,0.15)" : "rgba(99,102,241,0.15)",
    color: m === "POST" ? "#10b981" : "#a5b4fc",
    letterSpacing: "0.05em",
  }),
  endpoint: {
    fontSize: 12, color: "#8b909e",
    background: "#0d0f1a", padding: "2px 6px", borderRadius: 4,
  },
  apiDesc:  { fontSize: 12, color: "#555b6e", lineHeight: 1.6 },
};
