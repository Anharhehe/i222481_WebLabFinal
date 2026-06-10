import { useState, useEffect } from "react";
import { useDashboard } from "../context/DashboardContext";

/* ─── Icons ─────────────────────────────────────────────────── */
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6"  y1="6" x2="18" y2="18" />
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

const SpinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"
      opacity="0.4" />
    <path d="M12 2v4" />
  </svg>
);

/* ─── Field wrapper ─────────────────────────────────────────── */
function Field({ label, children }) {
  return (
    <div style={s.field}>
      <label style={s.label}>{label}</label>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
export default function EditProductModal({ product, onClose }) {
  const { setProductsList } = useDashboard();

  const [form, setForm]       = useState({
    title:    product.title    ?? "",
    category: product.category ?? "",
    price:    product.price    ?? "",
    stock:    product.stock    ?? "",
  });
  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState("");

  /* Prevent body scroll while modal is open */
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  /* Close on Escape */
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Title is required."); return; }
    if (isNaN(Number(form.price)) || form.price === "") { setError("Price must be a number."); return; }
    if (isNaN(Number(form.stock)) || form.stock === "") { setError("Stock must be a number."); return; }

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`https://dummyjson.com/products/${product.id}`, {
        method:  "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:    form.title,
          category: form.category,
          price:    Number(form.price),
          stock:    Number(form.stock),
        }),
      });

      if (!res.ok) throw new Error(`API error ${res.status}`);
      const saved = await res.json();

      /* ── Real-time context sync ── */
      setProductsList((prev) =>
        prev.map((p) => (p.id === saved.id ? { ...p, ...saved } : p))
      );

      setSuccess(true);
      setTimeout(() => { onClose(); }, 800);
    } catch (err) {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    /* Backdrop */
    <div style={s.backdrop} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={s.modal} role="dialog" aria-modal="true">

        {/* Header */}
        <div style={s.header}>
          <div>
            <p style={s.modalTitle}>Edit Product</p>
            <p style={s.modalSub}>ID #{product.id} · {product.category}</p>
          </div>
          <button style={s.closeBtn} onClick={onClose} aria-label="Close modal">
            <CloseIcon />
          </button>
        </div>

        {/* Thumbnail preview */}
        {product.thumbnail && (
          <div style={s.previewWrap}>
            <img src={product.thumbnail} alt={product.title} style={s.thumb} />
            <div>
              <p style={s.previewTitle}>{product.title}</p>
              <p style={s.previewMeta}>Rating: {product.rating ?? "—"} · Brand: {product.brand ?? "—"}</p>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={s.form}>
          <Field label="Product Title">
            <input
              style={s.input}
              value={form.title}
              onChange={set("title")}
              placeholder="Enter product title"
              disabled={saving}
            />
          </Field>

          <Field label="Category">
            <input
              style={s.input}
              value={form.category}
              onChange={set("category")}
              placeholder="e.g. smartphones"
              disabled={saving}
            />
          </Field>

          <div style={s.twoCol}>
            <Field label="Price ($)">
              <input
                style={s.input}
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={set("price")}
                placeholder="0.00"
                disabled={saving}
              />
            </Field>
            <Field label="Stock (units)">
              <input
                style={s.input}
                type="number"
                min="0"
                value={form.stock}
                onChange={set("stock")}
                placeholder="0"
                disabled={saving}
              />
            </Field>
          </div>

          {/* Error */}
          {error && (
            <div style={s.errorBox}>{error}</div>
          )}

          {/* Success */}
          {success && (
            <div style={s.successBox}>Saved successfully — closing…</div>
          )}

          {/* Actions */}
          <div style={s.actions}>
            <button type="button" style={s.cancelBtn} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" style={{ ...s.saveBtn, opacity: saving ? 0.7 : 1 }} disabled={saving}>
              {saving ? (
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={s.spinner} /> Saving…
                </span>
              ) : (
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <SaveIcon /> Save Changes
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const s = {
  backdrop: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,0.65)",
    backdropFilter: "blur(4px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 1000, padding: 16,
  },
  modal: {
    background: "#1a1d2e",
    border: "1px solid #252838",
    borderRadius: 16,
    width: "100%", maxWidth: 520,
    maxHeight: "90vh", overflowY: "auto",
    boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
  },
  header: {
    display: "flex", alignItems: "flex-start",
    justifyContent: "space-between",
    padding: "22px 24px 18px",
    borderBottom: "1px solid #252838",
  },
  modalTitle: { fontSize: 16, fontWeight: 700, color: "#f1f5f9" },
  modalSub:   { fontSize: 12, color: "#8b909e", marginTop: 3 },
  closeBtn: {
    background: "none", border: "none", cursor: "pointer",
    color: "#555b6e", padding: 4, borderRadius: 6,
    display: "flex", alignItems: "center",
    transition: "color 0.15s",
  },

  previewWrap: {
    display: "flex", alignItems: "center", gap: 14,
    margin: "18px 24px",
    padding: 14,
    background: "#111320",
    border: "1px solid #1e2133",
    borderRadius: 10,
  },
  thumb: { width: 60, height: 60, borderRadius: 8, objectFit: "cover", flexShrink: 0 },
  previewTitle: { fontSize: 14, fontWeight: 600, color: "#f1f5f9", marginBottom: 4 },
  previewMeta:  { fontSize: 12, color: "#8b909e" },

  form:  { padding: "0 24px 24px" },
  field: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 },
  label: { fontSize: 12, fontWeight: 600, color: "#8b909e", textTransform: "uppercase", letterSpacing: "0.05em" },
  input: {
    background: "#111320", border: "1px solid #252838", borderRadius: 8,
    color: "#f1f5f9", fontSize: 14, padding: "10px 12px",
    outline: "none", width: "100%",
    transition: "border-color 0.15s",
  },
  twoCol: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },

  errorBox: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    borderRadius: 8, padding: "10px 14px",
    color: "#ef4444", fontSize: 13, marginBottom: 14,
  },
  successBox: {
    background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
    borderRadius: 8, padding: "10px 14px",
    color: "#10b981", fontSize: 13, marginBottom: 14,
  },

  actions: { display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 },
  cancelBtn: {
    padding: "9px 20px", borderRadius: 8, cursor: "pointer",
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
    border: "2px solid rgba(255,255,255,0.3)",
    borderTopColor: "#fff",
    display: "inline-block",
    animation: "spin 0.7s linear infinite",
  },
};
