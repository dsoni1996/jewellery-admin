"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { Plus, Search, Edit2, Trash2, Loader2, X, Upload, ChevronDown, ChevronUp, Camera  } from "lucide-react";
import { Badge, Modal, Pagination, Toggle } from "../../../components/common";
import { api } from "../../../lib/api";

/* ── Dropdown values: backend models/Product.js ke saath same rakhna ── */
const CATEGORIES = [
  "Necklace Set", "Necklace", "Choker", "Earring", "Jhumka", "Chandbali",
  "Stud", "Bangle", "Bangle Set", "Bracelet", "Kada", "Ring",
  "Maang Tikka", "Matha Patti", "Nose Pin", "Anklet", "Toe Ring",
  "Waist Belt", "Hair Accessory", "Mangalsutra", "Pendant", "Chain",
  "Bridal Set", "Combo", "Other",
];
const MATERIALS = ["Brass", "Copper", "Alloy", "German Silver", "Stainless Steel", "Thread / Fabric", "Beads / Pearls", "Resin / Acrylic", "Other"];
const PLATINGS = ["Gold Plated", "Rose Gold Plated", "Silver Plated", "Rhodium Plated", "Oxidised", "Antique Finish", "Matte Gold", "Black Metal", "None"];
const STYLES = ["Kundan", "Temple", "Oxidised", "Polki Style", "AD / CZ", "Pearl", "Meenakari", "Jadau Style", "Beaded", "Minimal", "Traditional", "Western"];
const STONE_TYPES = ["American Diamond", "Cubic Zirconia", "Kundan", "Pearl", "Crystal", "Glass", "Beads", "Meenakari", "None"];
const OCCASIONS = ["engagement", "mehendi", "sangeet", "wedding", "reception", "honeymoon", "festive", "casual", "office", "party", "daily"];
const BADGES = ["Bestseller", "New Arrival", "Featured", "Limited", "Exclusive", "Top Rated", "Sale", "Trending"];
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const S = `
.prod-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px;}
.prod-card{background:var(--white);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;transition:box-shadow .2s,transform .2s;}
.prod-card:hover{box-shadow:var(--shadow-md);transform:translateY(-2px);}
.prod-card-img{width:100%;aspect-ratio:1;object-fit:cover;background:var(--bg);display:block;}
.prod-card-body{padding:12px 14px;}
.prod-card-tag{font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:var(--gold);margin-bottom:4px;}
.prod-card-name{font-size:14px;font-weight:500;color:var(--dark);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.prod-card-price{font-size:15px;font-weight:600;color:var(--dark);margin-bottom:8px;}
.prod-card-mrp{font-size:11px;font-weight:400;color:var(--text3);text-decoration:line-through;margin-left:6px;}
.prod-card-off{font-size:11px;font-weight:500;color:var(--green);margin-left:6px;}
.prod-card-actions{display:flex;gap:6px;}
.prod-card-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:5px;background:var(--bg);border:1px solid var(--border);padding:6px;font-size:11px;cursor:pointer;border-radius:var(--radius);color:var(--text2);transition:all .15s;font-family:var(--font-sans);letter-spacing:.5px;}
.prod-card-btn:hover{border-color:var(--gold);color:var(--gold);}
.prod-card-btn.danger:hover{border-color:var(--red);color:var(--red);background:var(--red-bg);}
.stock-dot{width:7px;height:7px;border-radius:50%;display:inline-block;margin-right:4px;}
.stock-in{background:var(--green);}.stock-out{background:var(--red);}
.view-toggle{display:flex;border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;}
.view-btn{background:none;border:none;padding:7px 12px;cursor:pointer;color:var(--text3);transition:all .15s;display:flex;align-items:center;}
.view-btn.active{background:var(--dark);color:var(--gold-light);}

/* ── Image uploader ── */
.img-upload-grid{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;}
.img-thumb-wrap{position:relative;width:72px;height:72px;flex-shrink:0;}
.img-thumb{width:100%;height:100%;object-fit:cover;border-radius:var(--radius);border:1px solid var(--border);display:block;background:var(--bg);}
.img-thumb-del{position:absolute;top:-6px;right:-6px;width:18px;height:18px;border-radius:50%;background:var(--red);color:#fff;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:700;transition:transform .15s;}
.img-thumb-del:hover{transform:scale(1.15);}
.img-thumb-primary{position:absolute;bottom:2px;left:2px;background:rgba(44,26,14,.75);color:#D4AF6A;font-size:8px;letter-spacing:.5px;padding:1px 5px;border-radius:2px;}
.img-upload-btn{width:72px;height:72px;border:1.5px dashed var(--border);border-radius:var(--radius);background:var(--bg);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:var(--gold);transition:all .2s;flex-shrink:0;}
.img-upload-btn:hover{border-color:var(--gold);background:var(--gold-pale);}
.img-upload-btn:disabled{opacity:.5;cursor:not-allowed;}
.img-upload-btn span{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:var(--text3);}
.img-url-row{display:flex;gap:8px;margin-top:4px;}
.img-sep{display:flex;align-items:center;gap:10px;margin:10px 0;font-size:11px;color:var(--text3);}
.img-sep::before,.img-sep::after{content:'';flex:1;height:1px;background:var(--border);}
.img-upload-progress{height:2px;background:var(--gold-pale);border-radius:1px;overflow:hidden;margin-top:4px;}
.img-upload-progress-bar{height:100%;background:var(--gold);transition:width .3s ease;}

/* ── Section accordion ── */
.form-section{border:1px solid var(--border);border-radius:var(--radius);margin-bottom:12px;overflow:hidden;}
.form-section-head{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--bg);cursor:pointer;user-select:none;}
.form-section-head:hover{background:var(--gold-pale);}
.form-section-title{font-size:11px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:var(--dark);}
.form-section-body{padding:14px;border-top:1px solid var(--border);}

.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F0E8;
  width: 100%;
  height: 100%;
}

/* ── Chips (occasion / style) ── */
.occasion-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;}
.occasion-chip{padding:4px 10px;border:1px solid var(--border);border-radius:20px;font-size:11px;cursor:pointer;background:var(--bg);color:var(--text2);transition:all .15s;}
.occasion-chip.selected{background:var(--gold);border-color:var(--gold);color:var(--white);font-weight:500;}

/* ── Tag input (sizes / colors / tags) ── */
.variant-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;}
.variant-tag{display:flex;align-items:center;gap:4px;padding:3px 8px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius);font-size:11px;color:var(--text2);}
.variant-tag button{background:none;border:none;cursor:pointer;color:var(--text3);display:flex;padding:0;line-height:1;}
.variant-tag button:hover{color:var(--red);}
.variant-input-row{display:flex;gap:6px;}
`;




const TEMPLATE_HEAD = "sku,name,category,price,mrp,quantity,material,plating,stoneType,description,occasion,style,tags,sizes,colors,images,badge,pieces,piecesList,costPrice";
const TEMPLATE_ROW = 'MAN-NKS-001,Kundan Bridal Necklace Set,Necklace Set,599,1299,10,Brass,Gold Plated,Kundan,Bridal set,wedding|festive,Kundan|Traditional,"bridal,kundan",Free Size,Maroon|Green,https://example.com/1.jpg,Bestseller,3,"1 Necklace, 2 Earrings",250';

function BulkImport({ open, onClose, onDone }) {
  const [file, setFile] = useState(null);
  const [stockMode, setStockMode] = useState("skip");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");

  const downloadTemplate = () => {
    const blob = new Blob(["\uFEFF" + TEMPLATE_HEAD + "\n" + TEMPLATE_ROW], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "products-template.csv";
    a.click();
  };

  const run = async (dryRun) => {
    if (!file) return setErr("Pehle file chuno");
    setBusy(true); setErr(""); if (dryRun) setRes(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const token = localStorage.getItem("admin_token");
      const r = await fetch(`${BASE}/products/bulk?dryRun=${dryRun ? 1 : 0}&stockMode=${stockMode}`, {
        method: "POST", headers: token ? { Authorization: `Bearer ${token}` } : {}, body: fd,
      });
      const data = await r.json();
      if (!data.success) throw new Error(data.message);
      setRes(data);
      if (!dryRun) onDone();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };

  const close = () => { setFile(null); setRes(null); setErr(""); onClose(); };
  const imported = res && !res.dryRun;

  return (
    <Modal open={open} onClose={close} title="Bulk <em>Upload</em>" width={720}
      footer={<>
        <button className="btn btn-outline btn-md" onClick={close}>Close</button>
        <button className="btn btn-outline btn-md" onClick={() => run(true)} disabled={busy || !file}>Check File</button>
        <button className="btn btn-primary btn-md" onClick={() => run(false)} disabled={busy || !file || !res || res.dryRun === false || res.summary.failed === res.rows.length}>
          {busy ? "Working…" : "Import"}
        </button>
      </>}>
      <p style={{ fontSize: 12, color: "var(--text3)", marginBottom: 12 }}>
        CSV ya Excel file do. Pehle "Check File" dabao, errors theek karo, phir "Import".{" "}
        <a href="#" onClick={(e) => { e.preventDefault(); downloadTemplate(); }} style={{ color: "var(--gold)" }}>Template download karo</a>
      </p>
      <div className="form-grid">
        <div className="form-field">
          <label className="form-label">File</label>
          <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => { setFile(e.target.files[0]); setRes(null); }} />
        </div>
        <div className="form-field">
          <label className="form-label">Purane SKU ka stock</label>
          <select className="form-select" value={stockMode} onChange={(e) => { setStockMode(e.target.value); setRes(null); }}>
            <option value="skip">Na badlo (sirf details update)</option>
            <option value="add">Sheet ki quantity jod do</option>
            <option value="set">Sheet ki quantity se replace karo</option>
          </select>
        </div>
      </div>
      {err && <p style={{ color: "var(--red)", fontSize: 12.5 }}>⚠ {err}</p>}
      {res && (
        <>
          <p style={{ fontSize: 13, margin: "12px 0" }}>
            {imported ? "Import ho gaya: " : "Check result: "}
            <b>{res.summary.created}</b> naye · <b>{res.summary.updated}</b> update · <b style={{ color: res.summary.failed ? "var(--red)" : "inherit" }}>{res.summary.failed}</b> error
          </p>
          <div style={{ maxHeight: 280, overflow: "auto" }}>
            <table className="tbl">
              <thead><tr><th>Row</th><th>SKU</th><th>Status</th></tr></thead>
              <tbody>
                {res.rows.map((r) => (
                  <tr key={r.row}>
                    <td>{r.row}</td><td>{r.sku}</td>
                    <td style={{ color: r.status === "error" ? "var(--red)" : "inherit", fontSize: 12 }}>{r.status === "error" ? r.error : r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  );
}

/* ── Image Uploader Component ── */
function ImageUploader({ thumbnail, images = [], onThumbChange, onImagesChange }) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [urlInput, setUrlInput] = useState("");
  const [urlErr, setUrlErr] = useState("");

  const uploadFiles = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setProgress(0);
    const uploaded = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name} is over 5MB`);
        continue;
      }
      const formData = new FormData();
      formData.append("image", file);
      try {
        const token = localStorage.getItem("admin_token");
        const res = await fetch(`${BASE}/upload/single`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        const data = await res.json();
        if (data.success && data.url) uploaded.push(data.url);
      } catch (e) {
        console.error("Upload failed:", e);
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }
    if (uploaded.length) {
      const allImgs = [...images, ...uploaded];
      onImagesChange(allImgs);
      if (!thumbnail) onThumbChange(allImgs[0]);
    }
    setUploading(false);
    setProgress(0);
    if (fileRef.current) fileRef.current.value = "";
  };

  const addUrl = () => {
    setUrlErr("");
    const url = urlInput.trim();
    if (!url) return;
    if (!url.startsWith("http")) {
      setUrlErr("Enter a valid URL starting with http");
      return;
    }
    const allImgs = [...images, url];
    onImagesChange(allImgs);
    if (!thumbnail) onThumbChange(url);
    setUrlInput("");
  };

  const removeImg = (idx) => {
    const next = images.filter((_, i) => i !== idx);
    onImagesChange(next);
    if (thumbnail === images[idx]) onThumbChange(next[0] || "");
  };

  return (
    <div>
      <div className="img-upload-grid">
        {images.map((url, i) => (
          <div key={i} className="img-thumb-wrap" title="Click to set as thumbnail">
            <img src={url} alt="" className="img-thumb" onClick={() => onThumbChange(url)} style={{ cursor: "pointer" }} />
            {thumbnail === url && <span className="img-thumb-primary">Main</span>}
            <button className="img-thumb-del" onClick={() => removeImg(i)} type="button">
              ✕
            </button>
          </div>
        ))}
        {images.length < 6 && (
          <button type="button" className="img-upload-btn" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 size={18} style={{ animation: "spin .8s linear infinite" }} /> : <Upload size={18} />}
            <span>{uploading ? "Uploading" : "Upload"}</span>
          </button>
        )}
      </div>
      {uploading && (
        <div className="img-upload-progress">
          <div className="img-upload-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => uploadFiles(e.target.files)} />
      <div className="img-sep">or paste URL</div>
      <div className="img-url-row">
        <input
          className="form-input"
          style={{ fontSize: 12 }}
          placeholder="https://example.com/image.jpg"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            setUrlErr("");
          }}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addUrl())}
        />
        <button type="button" className="btn btn-outline btn-sm" onClick={addUrl}>
          <Plus size={13} />
        </button>
      </div>
      {urlErr && <p style={{ fontSize: 11, color: "var(--red)", marginTop: 4 }}>{urlErr}</p>}
      <p style={{ fontSize: 11, color: "var(--text3)", marginTop: 6 }}>{images.length}/6 images · Click image to set as main thumbnail · Max 5MB each</p>
    </div>
  );
}

/* ── Collapsible form section ── */
function FormSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="form-section">
      <div className="form-section-head" onClick={() => setOpen((o) => !o)}>
        <span className="form-section-title">{title}</span>
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </div>
      {open && <div className="form-section-body">{children}</div>}
    </div>
  );
}

/* ── Tag input (sizes / colors / tags) ── */
function TagInput({ values = [], onChange, placeholder }) {
  const [inp, setInp] = useState("");
  const add = () => {
    const v = inp.trim();
    if (!v || values.includes(v)) return;
    onChange([...values, v]);
    setInp("");
  };
  return (
    <div>
      {values.length > 0 && (
        <div className="variant-tags">
          {values.map((v, i) => (
            <span key={i} className="variant-tag">
              {v}
              <button type="button" onClick={() => onChange(values.filter((_, j) => j !== i))}>
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="variant-input-row">
        <input
          className="form-input"
          style={{ fontSize: 12 }}
          placeholder={placeholder}
          value={inp}
          onChange={(e) => setInp(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        />
        <button type="button" className="btn btn-outline btn-sm" onClick={add}>
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}

/* ── Chip group (multi select) ── */
function ChipGroup({ options, selected = [], onToggle }) {
  return (
    <div className="occasion-chips">
      {options.map((opt) => (
        <button key={opt} type="button" className={`occasion-chip${selected.includes(opt) ? " selected" : ""}`} onClick={() => onToggle(opt)}>
          {opt}
        </button>
      ))}
    </div>
  );
}

/* ── Form helpers ── */
const emptyForm = () => ({
  sku: "",
  name: "",
  slug: "",
  description: "",
  category: "Necklace Set",
  subCategory: "",
  occasion: [],
  style: [],
  tags: [],

  material: "Brass",
  plating: "Gold Plated",
  stoneType: "None",
  shippingWeight: "",
  antiTarnish: false,
  nickelFree: false,
  careInstructions: "",

  "price.current": "",
  "price.original": "",
   offerText: "",
  costPrice: "",
  "tax.hsn": "7117",
  "tax.gstPercent": "",

  thumbnail: "",
  images: [],

  "inventory.quantity": 10,
  "inventory.lowStockThreshold": 5,

  "variants.sizes": [],
  "variants.colors": [],

  "returnPolicy.returnable": true,
  "returnPolicy.returnWindowDays": 7,

  isBestSeller: false,
  isNewArrival: false,
  isFeatured: false,
  isWedding: false,
  isActive: true,
  badge: null,

  pieces: 1,
  piecesList: "",
});

const num = (v) => (v === "" || v === null || v === undefined ? null : Number(v));

/* ════════════════════════════════════════
  MAIN PAGE
════════════════════════════════════════ */
export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");
  const [catFilter, setCat] = useState("");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [bulkOpen, setBulkOpen] = useState(false);
  const LIMIT = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.search = search;
      if (catFilter) params.category = catFilter;
      const { products: p, total: t } = await api.products.getAll(params);
      setProducts(p);
      setTotal(t);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [page, search, catFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setForm(emptyForm());
    setEditing(null);
    setErr("");
    setModal("add");
  };

  /* Sirf wahi fields form mein aate hain jo emptyForm() mein hain.
     Purane gold/silver wale fields (metal, purity, stones...) apne aap ignore ho jaate hain. */
  const openEdit = (prod) => {
    const flat = emptyForm();
    Object.entries(prod).forEach(([k, v]) => {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        Object.entries(v).forEach(([kk, vv]) => {
          const key = `${k}.${kk}`;
          if (key in flat) flat[key] = vv ?? flat[key];
        });
      } else if (k in flat) {
        flat[k] = v ?? flat[k];
      }
    });
    setForm(flat);
    setEditing(prod);
    setErr("");
    setModal("edit");
  };

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target?.value ?? e }));
  const setB = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const toggleIn = (key) => (val) => {
    setForm((p) => {
      const list = p[key] || [];
      return { ...p, [key]: list.includes(val) ? list.filter((o) => o !== val) : [...list, val] };
    });
  };

  const discountPreview = (() => {
    const c = Number(form["price.current"]);
    const o = Number(form["price.original"]);
    return c > 0 && o > c ? Math.round(((o - c) / o) * 100) : 0;
  })();
  const profitPreview = (() => {
    const c = Number(form["price.current"]);
    const k = Number(form.costPrice);
    if (!(c > 0) || !(k > 0)) return { amount: "", margin: "" };
    return { amount: Math.round((c - k) * 100) / 100, margin: Math.round(((c - k) / c) * 100) };
  })();
  const save = async () => {
    const current = Number(form["price.current"]);
    const original = num(form["price.original"]);

    if (!form.name?.trim()) return setErr("Product name is required");
    if (!form.sku?.trim()) return setErr("SKU is required");
    if (!(current > 0)) return setErr("Selling price is required");
    if (original && original < current) return setErr("MRP selling price se kam nahi ho sakta");

    setSaving(true);
    setErr("");
    try {
      const slug =
        form.slug?.trim() ||
        form.name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, "");

      /* GST: khaali chhodo to naye product par backend ka default lagega,
         edit mein purani value hi rahegi */
      const gst = form["tax.gstPercent"] !== "" ? Number(form["tax.gstPercent"]) : editing?.tax?.gstPercent;

      const body = {
        sku: form.sku.trim().toUpperCase(),
        name: form.name.trim(),
        slug,
        description: form.description,
        category: form.category,
        subCategory: form.subCategory,
        occasion: form.occasion || [],
        style: form.style || [],
        tags: form.tags || [],

        material: form.material || "Brass",
        plating: form.plating || "None",
        stoneType: form.stoneType || "None",
        shippingWeight: Number(form.shippingWeight || 0),
        antiTarnish: !!form.antiTarnish,
        nickelFree: !!form.nickelFree,
        careInstructions: form.careInstructions || null,

        price: { current, original, currency: "INR" }, // discountPercent backend nikalta hai
        costPrice: num(form.costPrice),
        offerText: form.offerText || null,
        tax: { hsn: form["tax.hsn"] || "7117", ...(gst !== undefined && gst !== null ? { gstPercent: gst } : {}) },

        thumbnail: form.thumbnail,
        images: form.images || [],

        inventory: {
          quantity: Number(form["inventory.quantity"] || 0), // inStock backend nikalta hai
          lowStockThreshold: Number(form["inventory.lowStockThreshold"] || 0),
        },

        variants: { sizes: form["variants.sizes"] || [], colors: form["variants.colors"] || [] },

        returnPolicy: {
          returnable: !!form["returnPolicy.returnable"],
          returnWindowDays: Number(form["returnPolicy.returnWindowDays"] || 0),
        },

        isBestSeller: form.isBestSeller,
        isNewArrival: form.isNewArrival,
        isFeatured: form.isFeatured,
        isWedding: form.isWedding,
        isActive: form.isActive,
        badge: form.badge || null,

        pieces: Number(form.pieces || 1),
        piecesList: form.piecesList,
      };

      if (editing) {
        await api.products.update(editing._id, body);
      } else {
        await api.products.create(body);
      }
      setModal(null);
      load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (prod) => {
    if (!confirm(`Delete "${prod.name}"?`)) return;
    await api.products.remove(prod._id);
    load();
  };

  const fmt = (n) => (n ? "₹ " + Number(n).toLocaleString("en-IN") : "—");

  return (
    <>
      <style>{S}</style>

      {/* Toolbar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar">
          <div className="filter-search" style={{ flex: 2 }}>
            <Search size={13} style={{ color: "var(--text3)", flexShrink: 0 }} />
            <input
              placeholder="Search products…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text3)", display: "flex" }}>
                <X size={13} />
              </button>
            )}
          </div>
          <select
            className="filter-select"
            value={catFilter}
            onChange={(e) => {
              setCat(e.target.value);
              setPage(1);
            }}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="view-toggle">
            <button className={`view-btn${view === "grid" ? " active" : ""}`} onClick={() => setView("grid")}>
              ⊞
            </button>
            <button className={`view-btn${view === "table" ? " active" : ""}`} onClick={() => setView("table")}>
              ☰
            </button>
          </div>
          <button className="btn btn-outline btn-md" onClick={() => setBulkOpen(true)}>
            <Upload size={14} /> Bulk Upload
          </button>

          <button className="btn btn-primary btn-md" onClick={openAdd}>
            <Plus size={14} /> Add Product
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60, color: "var(--text3)" }}>
          <Loader2 size={24} className="loader-spin" />
        </div>
      ) : view === "grid" ? (
        <>
          <div className="prod-grid">
            {products.map((p) => (
              <div key={p._id} className="prod-card">
                {/* <img src={p.thumbnail || "https://picsum.photos/400/400?random=99"} alt={p.name} className="prod-card-img" /> */}
                {p.thumbnail ? (
                  <img src={p.thumbnail} alt={p.name} className="prod-card-img" />
                ) : (
                  <div className="prod-card-img">
                    <Camera size={40} color="#B8862A" />
                  </div>
                )}
                <div className="prod-card-body">
                  <p className="prod-card-tag">
                    {p.plating && p.plating !== "None" ? `${p.plating} · ` : ""}
                    {p.category}
                  </p>
                  <p className="prod-card-name">{p.name}</p>
                  <p className="prod-card-price">
                    {fmt(p.price?.current)}
                    {p.price?.discountPercent > 0 && (
                      <>
                        <span className="prod-card-mrp">{fmt(p.price?.original)}</span>
                        <span className="prod-card-off">{p.price.discountPercent}% off</span>
                      </>
                    )}
                  </p>
                                    {p.costPrice != null && (
                    <p style={{ fontSize: 11, color: "var(--text3)", margin: "-4px 0 8px" }}>
                      Cost {fmt(p.costPrice)}
                      {p.price?.current > 0 && <> · Profit {fmt(p.price.current - p.costPrice)}</>}
                    </p>
                  )}
                  <div style={{ display: "flex", gap: 6, marginBottom: 8, flexWrap: "wrap" }}>
                    {p.isBestSeller && <Badge variant="amber">Bestseller</Badge>}
                    {p.isNewArrival && <Badge variant="green">New</Badge>}
                    <span style={{ fontSize: 11, color: p.inventory?.inStock ? "var(--green)" : "var(--red)" }}>
                      <span className={`stock-dot ${p.inventory?.inStock ? "stock-in" : "stock-out"}`} />
                      {p.inventory?.inStock ? `${p.inventory?.quantity} in stock` : "Out of stock"}
                    </span>
                  </div>
                  <div className="prod-card-actions">
                    <button className="prod-card-btn" onClick={() => openEdit(p)}>
                      <Edit2 size={12} /> Edit
                    </button>
                    <button className="prod-card-btn danger" onClick={() => remove(p)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20 }}>
            <Pagination page={page} pages={Math.ceil(total / LIMIT)} total={total} limit={LIMIT} onPage={setPage} />
          </div>
        </>
      ) : (
        <div className="card">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Cost</th>
                  <th>Stock</th>
                  <th>Flags</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <img src={p.thumbnail} alt="" className="tbl-img" />
                        <div>
                          <p className="tbl-name">{p.name}</p>
                          <p className="tbl-sub">{[p.material, p.plating].filter(Boolean).join(" · ")}</p>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{p.sku}</td>
                    <td>
                      <Badge variant="gray">{p.category}</Badge>
                    </td>
                    <td style={{ fontWeight: 500 }}>{fmt(p.price?.current)}</td>
                                        <td style={{ color: "var(--text3)" }}>{fmt(p.costPrice)}</td>
                    <td>
                      <span style={{ fontSize: 12, color: p.inventory?.inStock ? "var(--green)" : "var(--red)" }}>
                        <span className={`stock-dot ${p.inventory?.inStock ? "stock-in" : "stock-out"}`} />
                        {p.inventory?.quantity}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        {p.isBestSeller && <Badge variant="amber">BS</Badge>}
                        {p.isNewArrival && <Badge variant="green">New</Badge>}
                        {p.isFeatured && <Badge variant="blue">Feat</Badge>}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>
                          <Edit2 size={12} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: "0 16px" }}>
            <Pagination page={page} pages={Math.ceil(total / LIMIT)} total={total} limit={LIMIT} onPage={setPage} />
          </div>
        </div>
      )}

      {/* ════ Add / Edit Modal ════ */}
      <Modal
        open={modal === "add" || modal === "edit"}
        onClose={() => setModal(null)}
        title={modal === "add" ? "Add <em>Product</em>" : "Edit <em>Product</em>"}
        width={720}
        footer={
          <>
            <button className="btn btn-outline btn-md" onClick={() => setModal(null)}>
              Cancel
            </button>
            <button className="btn btn-primary btn-md" onClick={save} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={13} className="loader-spin" /> Saving…
                </>
              ) : (
                "Save Product"
              )}
            </button>
          </>
        }>
        {err && <div style={{ background: "var(--red-bg)", color: "var(--red)", padding: "10px 14px", borderRadius: "var(--radius)", marginBottom: 16, fontSize: 12.5 }}>⚠ {err}</div>}

        {/* ── 1. Basic Info ── */}
        <FormSection title="Basic Info">
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Product Name *</label>
              <input className="form-input" value={form.name} onChange={setF("name")} placeholder="Kundan Bridal Necklace Set" />
            </div>
            <div className="form-field">
              <label className="form-label">SKU *</label>
              <input className="form-input" value={form.sku} onChange={setF("sku")} placeholder="MAN-NKS-001" />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Slug (URL)</label>
              <input className="form-input" value={form.slug} onChange={setF("slug")} placeholder="auto-generated if empty" />
            </div>
            <div className="form-field">
              <label className="form-label">Sub-Category</label>
              <input className="form-input" value={form.subCategory} onChange={setF("subCategory")} placeholder="e.g. Choker Set, Long Haar…" />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description} onChange={setF("description")} rows={3} />
          </div>
          <div className="form-field" style={{ marginTop: 4 }}>
            <label className="form-label">Offer Text</label>
            <input className="form-input" value={form.offerText} onChange={setF("offerText")} placeholder="e.g. Free earrings on orders above ₹999" />
          </div>
        </FormSection>

        {/* ── 2. Images ── */}
        <FormSection title="Product Images">
          <ImageUploader
            thumbnail={form.thumbnail}
            images={form.images || []}
            onThumbChange={(url) => setForm((p) => ({ ...p, thumbnail: url }))}
            onImagesChange={(imgs) => setForm((p) => ({ ...p, images: imgs }))}
          />
        </FormSection>

        {/* ── 3. Category & Material ── */}
        <FormSection title="Category & Material">
          <div className="form-grid three">
            <div className="form-field">
              <label className="form-label">Category *</label>
              <select className="form-select" value={form.category} onChange={setF("category")}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Base Material</label>
              <select className="form-select" value={form.material} onChange={setF("material")}>
                {MATERIALS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Plating / Finish</label>
              <select className="form-select" value={form.plating} onChange={setF("plating")}>
                {PLATINGS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Stone / Bead Type</label>
              <select className="form-select" value={form.stoneType} onChange={setF("stoneType")}>
                {STONE_TYPES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Shipping Weight (g)</label>
              <input className="form-input" type="number" value={form.shippingWeight} onChange={setF("shippingWeight")} placeholder="120" />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Style</label>
            <ChipGroup options={STYLES} selected={form.style} onToggle={toggleIn("style")} />
          </div>
        </FormSection>

        {/* ── 4. Pricing & Stock ── */}
        <FormSection title="Pricing, Tax & Stock">
          <div className="form-grid three">
            <div className="form-field">
              <label className="form-label">Selling Price (₹) *</label>
              <input className="form-input" type="number" value={form["price.current"]} onChange={setF("price.current")} placeholder="599" />
            </div>
            <div className="form-field">
              <label className="form-label">MRP (₹)</label>
              <input className="form-input" type="number" value={form["price.original"]} onChange={setF("price.original")} placeholder="1299" />
            </div>
            <div className="form-field">
              <label className="form-label">Discount % (auto)</label>
              <input className="form-input" value={discountPreview} readOnly style={{ background: "var(--bg)" }} />
            </div>
          </div>
                    <div className="form-grid three">
            <div className="form-field">
              <label className="form-label">Cost Price (₹) </label>
              <input className="form-input" type="number" min="0" value={form.costPrice} onChange={setF("costPrice")} placeholder="65" />
            </div>
            <div className="form-field">
              <label className="form-label">Profit / piece (auto)</label>
              <input className="form-input" value={profitPreview.amount} readOnly style={{ background: "var(--bg)" }} />
            </div>
            <div className="form-field">
              <label className="form-label">Margin % (auto)</label>
              <input className="form-input" value={profitPreview.margin} readOnly style={{ background: "var(--bg)" }} />
            </div>
          </div>
          <div className="form-grid three">
            <div className="form-field">
              <label className="form-label">HSN Code</label>
              <input className="form-input" value={form["tax.hsn"]} onChange={setF("tax.hsn")} />
            </div>
            <div className="form-field">
              <label className="form-label">GST % (khaali = default)</label>
              <input className="form-input" type="number" step="0.1" value={form["tax.gstPercent"]} onChange={setF("tax.gstPercent")} placeholder="default" />
            </div>
            <div className="form-field">
              <label className="form-label">Stock Quantity</label>
              <input className="form-input" type="number" value={form["inventory.quantity"]} onChange={setF("inventory.quantity")} />
            </div>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Low Stock Alert At</label>
              <input className="form-input" type="number" value={form["inventory.lowStockThreshold"]} onChange={setF("inventory.lowStockThreshold")} />
            </div>
          </div>
          <p style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>Discount % aur In-Stock status stock/price se apne aap set hote hain.</p>
        </FormSection>

        {/* ── 5. Variants ── */}
        <FormSection title="Variants (Sizes & Colors)" defaultOpen={false}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Sizes</label>
              <TagInput values={form["variants.sizes"]} onChange={(v) => setForm((p) => ({ ...p, "variants.sizes": v }))} placeholder="e.g. 2.4, 2.6, 2.8 / Free Size" />
            </div>
            <div className="form-field">
              <label className="form-label">Colors</label>
              <TagInput values={form["variants.colors"]} onChange={(v) => setForm((p) => ({ ...p, "variants.colors": v }))} placeholder="e.g. Maroon, Green, Pink" />
            </div>
          </div>
        </FormSection>

        {/* ── 6. Occasions ── */}
        <FormSection title="Occasion Tags" defaultOpen={false}>
          <p style={{ fontSize: 11, color: "var(--text3)", marginBottom: 6 }}>Select all that apply</p>
          <ChipGroup options={OCCASIONS} selected={form.occasion} onToggle={toggleIn("occasion")} />
        </FormSection>

        {/* ── 7. Quality & Care ── */}
        <FormSection title="Quality & Care" defaultOpen={false}>
          <p style={{ fontSize: 11, color: "var(--text3)", marginBottom: 10 }}>Sirf wahi claim on karo jo sach ho, customers ko ye product page par dikhega.</p>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 12 }}>
            <Toggle value={form.antiTarnish} onChange={setB("antiTarnish")} label="Anti-Tarnish" />
            <Toggle value={form.nickelFree} onChange={setB("nickelFree")} label="Nickel Free" />
          </div>
          <div className="form-field">
            <label className="form-label">Care Instructions</label>
            <textarea
              className="form-textarea"
              rows={3}
              value={form.careInstructions}
              onChange={setF("careInstructions")}
              placeholder="Paani, perfume aur cream se door rakho. Airtight box mein store karo."
            />
          </div>
        </FormSection>

        {/* ── 8. Return policy ── */}
        <FormSection title="Return Policy" defaultOpen={false}>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", alignItems: "flex-end" }}>
            <Toggle value={form["returnPolicy.returnable"]} onChange={setB("returnPolicy.returnable")} label="Returnable" />
            <div className="form-field" style={{ maxWidth: 180 }}>
              <label className="form-label">Return Window (days)</label>
              <input className="form-input" type="number" min="0" value={form["returnPolicy.returnWindowDays"]} onChange={setF("returnPolicy.returnWindowDays")} />
            </div>
          </div>
        </FormSection>

        {/* ── 9. Search tags ── */}
        <FormSection title="Search Tags" defaultOpen={false}>
          <TagInput values={form.tags} onChange={(v) => setForm((p) => ({ ...p, tags: v }))} placeholder="e.g. bridal, kundan, long haar (Enter dabao)" />
        </FormSection>

        {/* ── 10. Flags ── */}
        <FormSection title="Flags & Badge">
          <div className="form-field">
            <label className="form-label">Badge</label>
            <select className="form-select" value={form.badge || ""} onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value || null }))}>
              <option value="">No Badge</option>
              {BADGES.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <p style={{ fontSize: 11, color: "var(--text3)", margin: "14px 0 10px" }}>Flags</p>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            <Toggle value={form.isBestSeller} onChange={setB("isBestSeller")} label="Bestseller" />
            <Toggle value={form.isNewArrival} onChange={setB("isNewArrival")} label="New Arrival" />
            <Toggle value={form.isFeatured} onChange={setB("isFeatured")} label="Featured" />
            <Toggle value={form.isWedding} onChange={setB("isWedding")} label="Bridal/Wedding" />
            <Toggle value={form.isActive} onChange={setB("isActive")} label="Active Product" />
          </div>
        </FormSection>

        {/* ── 11. Set pieces ── */}
        <FormSection title="Set Pieces" defaultOpen={false}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Pieces Count</label>
              <input type="number" min="1" className="form-input" value={form.pieces} onChange={setF("pieces")} />
            </div>
            <div className="form-field">
              <label className="form-label">Pieces List</label>
              <input className="form-input" value={form.piecesList} onChange={setF("piecesList")} placeholder="1 Necklace, 2 Earrings, 1 Maang Tikka" />
            </div>
          </div>
        </FormSection>
      </Modal>
      <BulkImport open={bulkOpen} onClose={() => setBulkOpen(false)} onDone={load} />
    </>
  );
}