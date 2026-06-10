import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDashboard }      from "../context/DashboardContext";
import EditProductModal      from "../components/EditProductModal";

/* ─── Icons ─────────────────────────────────────────────────── */
const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const ClearIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6"  y1="6" x2="18" y2="18" />
  </svg>
);

const StarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24"
    fill="#f59e0b" stroke="#f59e0b" strokeWidth="1">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const AddIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5"  y1="12" x2="19" y2="12" />
  </svg>
);

/* ─── Single product card ────────────────────────────────────── */
function ProductCard({ product, isHighlighted, onEdit }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        ...s.card,
        ...(isHighlighted ? s.cardHighlighted : {}),
        ...(hovered       ? s.cardHovered     : {}),
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      id={`product-${product.id}`}
    >
      {/* Thumbnail */}
      <div style={s.imgWrap}>
        <img src={product.thumbnail} alt={product.title} style={s.img}
          onError={(e) => { e.target.style.display = "none"; }} />
        {isHighlighted && (
          <span style={s.highlightBadge}>Selected</span>
        )}
      </div>

      {/* Body */}
      <div style={s.cardBody}>
        <div style={s.cardTop}>
          <span style={s.category}>{product.category}</span>
          <span style={s.rating}>
            <StarIcon /> {product.rating?.toFixed(1) ?? "—"}
          </span>
        </div>

        <p style={s.title} title={product.title}>{product.title}</p>

        <div style={s.priceRow}>
          <span style={s.price}>${product.price.toFixed(2)}</span>
          <span style={{ ...s.stock, color: product.stock < 20 ? "#ef4444" : "#10b981" }}>
            {product.stock} in stock
          </span>
        </div>

        <button style={s.editBtn} onClick={() => onEdit(product)}>
          <EditIcon /> Edit
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════ */
export default function Products() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const {
    productsList, setProductsList,
    selectedProductId, setSelectedProductId,
  } = useDashboard();

  const [localProducts,  setLocalProducts]  = useState([]);
  const [query,          setQuery]          = useState("");
  const [searching,      setSearching]      = useState(false);
  const [loading,        setLoading]        = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);

  /* ── Initial fetch ─────────────────────────────────────────── */
  useEffect(() => {
    if (productsList.length > 0) {
      setLocalProducts(productsList);
      setLoading(false);
      return;
    }
    fetch("https://dummyjson.com/products?limit=100")
      .then((r) => r.json())
      .then((data) => {
        setProductsList(data.products);
        setLocalProducts(data.products);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ── Sync grid when context updates (add / edit) ───────────── */
  useEffect(() => {
    if (productsList.length > 0 && !query) {
      setLocalProducts(productsList);
    }
  }, [productsList, query]);

  /* ── Deep-link: open modal when URL has :id ────────────────── */
  useEffect(() => {
    if (!id || productsList.length === 0) return;
    const found = productsList.find((p) => p.id === Number(id));
    if (found) {
      setEditingProduct(found);
      setSelectedProductId(found.id);
      setTimeout(() => {
        document.getElementById(`product-${found.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, productsList]);

  /* ── Live search with 400ms debounce ───────────────────────── */
  useEffect(() => {
    if (!query.trim()) {
      setLocalProducts(productsList);
      return;
    }
    const timer = setTimeout(() => {
      setSearching(true);
      fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => { setLocalProducts(d.products); setSearching(false); })
        .catch(() => setSearching(false));
    }, 400);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  /* ── Open edit modal ────────────────────────────────────────── */
  const handleEdit = useCallback((product) => {
    setEditingProduct(product);
    setSelectedProductId(product.id);
    navigate(`/products/${product.id}/edit`, { replace: true });
  }, [navigate, setSelectedProductId]);

  /* ── Close modal ────────────────────────────────────────────── */
  const handleCloseModal = useCallback(() => {
    setEditingProduct(null);
    navigate("/products", { replace: true });
  }, [navigate]);

  return (
    <div>
      {/* ── Page header ──────────────────────────────────────── */}
      <div style={s.pageHeader}>
        <div>
          <h1 style={s.pageTitle}>Products</h1>
          <p style={s.pageSub}>
            {loading ? "Loading…" : `${localProducts.length} products found`}
          </p>
        </div>
        <button style={s.addBtn} onClick={() => navigate("/add-product")}>
          <AddIcon /> Add Product
        </button>
      </div>

      {/* ── Search bar ───────────────────────────────────────── */}
      <div style={s.searchWrap}>
        <span style={s.searchIcon}><SearchIcon /></span>
        <input
          style={s.searchInput}
          placeholder="Search products by name, category…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {searching && <span style={s.spinnerInline} />}
        {query && !searching && (
          <button style={s.clearBtn} onClick={() => setQuery("")}>
            <ClearIcon />
          </button>
        )}
      </div>

      {/* ── Highlighted banner ───────────────────────────────── */}
      {selectedProductId && !editingProduct && (
        <div style={s.banner}>
          Product #{selectedProductId} is highlighted — navigated from Analytics.
        </div>
      )}

      {/* ── Grid / States ────────────────────────────────────── */}
      {loading ? (
        <div style={s.loadingWrap}>
          <div style={s.spinner} />
          <span style={{ color: "#8b909e" }}>Fetching products from API…</span>
        </div>
      ) : localProducts.length === 0 ? (
        <div style={s.emptyWrap}>
          <p style={{ color: "#555b6e", fontSize: 14 }}>No products match "{query}"</p>
        </div>
      ) : (
        <div style={s.grid}>
          {localProducts.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isHighlighted={p.id === selectedProductId}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {/* ── Edit modal ───────────────────────────────────────── */}
      {editingProduct && (
        <EditProductModal product={editingProduct} onClose={handleCloseModal} />
      )}
    </div>
  );
}

/* ─── Styles ─────────────────────────────────────────────────── */
const s = {
  pageHeader: {
    display: "flex", alignItems: "flex-start",
    justifyContent: "space-between", marginBottom: 24, gap: 12, flexWrap: "wrap",
  },
  pageTitle: { fontSize: 22, fontWeight: 700, color: "#f1f5f9", letterSpacing: "-0.3px" },
  pageSub:   { fontSize: 13, color: "#8b909e", marginTop: 4 },
  addBtn: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "9px 18px", borderRadius: 8, cursor: "pointer",
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    border: "none", color: "#fff", fontSize: 14, fontWeight: 600, flexShrink: 0,
  },

  searchWrap: {
    position: "relative", display: "flex", alignItems: "center",
    marginBottom: 24, background: "#1a1d2e",
    border: "1px solid #252838", borderRadius: 10, padding: "0 14px",
  },
  searchIcon:    { color: "#555b6e", display: "flex", marginRight: 8, flexShrink: 0 },
  searchInput: {
    flex: 1, background: "transparent", border: "none",
    color: "#f1f5f9", fontSize: 14, padding: "12px 0", outline: "none",
  },
  spinnerInline: {
    width: 14, height: 14, borderRadius: "50%",
    border: "2px solid #252838", borderTopColor: "#6366f1",
    display: "inline-block", animation: "spin 0.7s linear infinite", flexShrink: 0,
  },
  clearBtn: {
    background: "none", border: "none", cursor: "pointer",
    color: "#555b6e", display: "flex", padding: 2, flexShrink: 0,
  },

  banner: {
    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: 8, padding: "10px 16px",
    color: "#a5b4fc", fontSize: 13, marginBottom: 20,
  },

  loadingWrap: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: 12, padding: 80, flexDirection: "column",
  },
  emptyWrap: {
    display: "flex", alignItems: "center", justifyContent: "center",
    padding: 60, background: "#1a1d2e", border: "1px solid #252838", borderRadius: 12,
  },
  spinner: {
    width: 28, height: 28, borderRadius: "50%",
    border: "3px solid #252838", borderTopColor: "#6366f1",
    animation: "spin 0.7s linear infinite",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: 18,
  },

  card: {
    background: "#1a1d2e", border: "1px solid #252838",
    borderRadius: 12, overflow: "hidden",
    transition: "transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
    display: "flex", flexDirection: "column",
  },
  cardHovered:     { transform: "translateY(-2px)", borderColor: "#6366f1" },
  cardHighlighted: { borderColor: "#6366f1", boxShadow: "0 0 0 3px rgba(99,102,241,0.2)" },

  imgWrap: {
    position: "relative", background: "#111320",
    height: 160, overflow: "hidden",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  img:            { width: "100%", height: "100%", objectFit: "cover" },
  highlightBadge: {
    position: "absolute", top: 8, right: 8,
    background: "#6366f1", color: "#fff",
    fontSize: 10, fontWeight: 700, padding: "3px 8px",
    borderRadius: 20, textTransform: "uppercase", letterSpacing: "0.05em",
  },

  cardBody: { padding: "14px 14px 16px", display: "flex", flexDirection: "column", flex: 1 },
  cardTop:  { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  category: {
    fontSize: 10, fontWeight: 600, color: "#6366f1",
    textTransform: "uppercase", letterSpacing: "0.07em",
    background: "rgba(99,102,241,0.1)", padding: "2px 7px", borderRadius: 4,
  },
  rating: { display: "flex", alignItems: "center", gap: 3, fontSize: 12, color: "#f59e0b" },
  title: {
    fontSize: 13, fontWeight: 600, color: "#f1f5f9",
    marginBottom: 10, lineHeight: 1.4, flex: 1,
    display: "-webkit-box", WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical", overflow: "hidden",
  },
  priceRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  price:    { fontSize: 16, fontWeight: 700, color: "#f1f5f9" },
  stock:    { fontSize: 11, fontWeight: 500 },
  editBtn: {
    display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
    width: "100%", padding: "8px 0",
    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)",
    borderRadius: 7, color: "#a5b4fc", fontSize: 13, fontWeight: 500,
    cursor: "pointer", transition: "background 0.15s ease",
  },
};
