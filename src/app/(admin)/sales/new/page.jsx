"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Trash2, Loader2 } from "lucide-react";
import { api } from "../../../../lib/api";

const ADMIN = "/sales";
const fmt = (n) => "₹ " + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const S = `
.pos-wrap{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:20px;align-items:start;}
@media(max-width:900px){.pos-wrap{grid-template-columns:1fr;}}
.pos-card{background:var(--white,#fff);border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:16px;}
.pos-title{font-size:11px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:var(--dark,#2c1a0e);margin:0 0 12px;}
.pos-search{display:flex;align-items:center;gap:8px;border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:0 10px;background:var(--bg,#faf8f5);margin-bottom:10px;color:var(--text3,#8a7a6a);}
.pos-search input{flex:1;border:none;outline:none;background:none;padding:10px 0;font-size:13px;font-family:inherit;color:var(--dark,#2c1a0e);}
.pos-results{border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);margin-bottom:12px;overflow:hidden;}
.pos-result{padding:9px 12px;cursor:pointer;display:flex;justify-content:space-between;gap:10px;font-size:13px;border-bottom:1px solid var(--border,#e8e0d4);color:var(--dark,#2c1a0e);}
.pos-result:last-child{border-bottom:none;}
.pos-result:hover{background:var(--gold-pale,#fbf5e6);}
.pos-result small{color:var(--text3,#8a7a6a);}
.pos-tbl-wrap{overflow-x:auto;}
.pos-tbl{width:100%;border-collapse:collapse;font-size:13px;}
.pos-tbl th{text-align:left;padding:9px 10px;font-size:10px;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8a7a6a);background:var(--bg,#faf8f5);border-bottom:1px solid var(--border,#e8e0d4);white-space:nowrap;}
.pos-tbl td{padding:10px;border-bottom:1px solid var(--border,#e8e0d4);vertical-align:middle;color:var(--dark,#2c1a0e);}
.pos-tbl small{color:var(--text3,#8a7a6a);}
.pos-empty{text-align:center;color:var(--text3,#8a7a6a);padding:36px 10px!important;}
.pos-input{width:100%;box-sizing:border-box;border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:8px 10px;font-size:13px;font-family:inherit;background:var(--white,#fff);color:var(--dark,#2c1a0e);outline:none;}
.pos-input:focus{border-color:var(--gold,#b8923a);}
.pos-field{margin-bottom:10px;}
.pos-label{display:block;font-size:11px;color:var(--text2,#6b5b4b);margin-bottom:4px;letter-spacing:.3px;}
.pos-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.pos-check{font-size:12px;display:flex;align-items:center;gap:6px;margin:6px 0 12px;color:var(--text2,#6b5b4b);cursor:pointer;}
.pos-sum{border-top:1px solid var(--border,#e8e0d4);margin-top:12px;padding-top:12px;font-size:13px;color:var(--dark,#2c1a0e);}
.pos-sum div{display:flex;justify-content:space-between;}
.pos-sum .grand{font-weight:600;font-size:17px;margin-top:6px;}
.pos-err{color:var(--red,#c62828);font-size:12px;margin:10px 0 0;}
.pos-save{width:100%;margin-top:14px;display:flex;align-items:center;justify-content:center;gap:6px;background:var(--dark,#2c1a0e);color:var(--gold-light,#d4af6a);border:none;border-radius:var(--radius,6px);padding:12px;font-size:12px;letter-spacing:.8px;text-transform:uppercase;cursor:pointer;}
.pos-save:disabled{opacity:.6;cursor:not-allowed;}
.pos-del{background:none;border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:6px 8px;cursor:pointer;color:var(--text3,#8a7a6a);display:flex;}
.pos-del:hover{border-color:var(--red,#c62828);color:var(--red,#c62828);}
@keyframes pos-spin{to{transform:rotate(360deg);}}
.pos-spin{animation:pos-spin .8s linear infinite;}
`;

export default function NewSale() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: "", phone: "", gstin: "", address: "" });
  const [discount, setDiscount] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [igst, setIgst] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!q.trim()) return setResults([]);
    const t = setTimeout(async () => {
      try { setResults((await api.salesApi.searchProducts(q.trim())).products || []); } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const add = (p) => {
    if (!(p.inventory?.quantity > 0)) return setErr(`${p.name} out of stock hai`);
    setErr("");
    setCart((c) => {
      const i = c.findIndex((x) => x.product === p._id);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: Math.min(x.qty + 1, x.stock) } : x));
      return [...c, { product: p._id, name: p.name, sku: p.sku, qty: 1, rate: p.price.current, stock: p.inventory.quantity }];
    });
    setQ(""); setResults([]);
  };
  const upd = (i, k, v) => setCart((c) => c.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const gross = cart.reduce((s, x) => s + Number(x.rate || 0) * Number(x.qty || 0), 0);
  const total = Math.max(0, gross - (Number(discount) || 0));

  const save = async () => {
    if (!cart.length) return setErr("Pehle koi product add karo");
    setSaving(true); setErr("");
    try {
      const { sale } = await api.salesApi.create({
        items: cart.map(({ product, name, qty, rate }) => ({ product, name, qty: Number(qty), rate: Number(rate) })),
        customer, discount: Number(discount) || 0, paymentMode, igst,
      });
      router.push(`${ADMIN}/${sale._id}?print=1`);
    } catch (e) { setErr(e.message); setSaving(false); }
  };

  const labels = { name: "Name", phone: "Phone", gstin: "GSTIN (optional)", address: "Address" };

  return (
    <>
      <style>{S}</style>
      <div className="pos-wrap">
        {/* Left: product search + cart */}
        <div className="pos-card">
          <div className="pos-search">
            <Search size={14} />
            <input placeholder="Product name ya SKU search karo…" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          </div>
          {results.length > 0 && (
            <div className="pos-results">
              {results.map((p) => (
                <div key={p._id} className="pos-result" onClick={() => add(p)}>
                  <span>{p.name} <small>{p.sku}</small></span>
                  <span>{fmt(p.price?.current)} · stock {p.inventory?.quantity ?? 0}</span>
                </div>
              ))}
            </div>
          )}
          <div className="pos-tbl-wrap">
            <table className="pos-tbl">
              <thead>
                <tr><th>Item</th><th style={{ width: 100 }}>Rate</th><th style={{ width: 80 }}>Qty</th><th style={{ width: 110 }}>Total</th><th style={{ width: 40 }} /></tr>
              </thead>
              <tbody>
                {cart.map((x, i) => (
                  <tr key={x.product}>
                    <td>{x.name}<br /><small>{x.sku} · stock {x.stock}</small></td>
                    <td><input className="pos-input" type="number" min="0" value={x.rate} onChange={(e) => upd(i, "rate", e.target.value)} /></td>
                    <td><input className="pos-input" type="number" min="1" max={x.stock} value={x.qty} onChange={(e) => upd(i, "qty", Math.min(Number(e.target.value), x.stock))} /></td>
                    <td>{fmt(x.rate * x.qty)}</td>
                    <td><button className="pos-del" onClick={() => setCart((c) => c.filter((_, j) => j !== i))}><Trash2 size={13} /></button></td>
                  </tr>
                ))}
                {!cart.length && <tr><td colSpan={5} className="pos-empty">Cart khaali hai. Upar se product search karke add karo.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: customer + totals */}
        <div className="pos-card">
          <h4 className="pos-title">Customer</h4>
          {Object.keys(labels).map((k) => (
            <div className="pos-field" key={k}>
              <label className="pos-label">{labels[k]}</label>
              <input className="pos-input" value={customer[k]} onChange={(e) => setCustomer({ ...customer, [k]: e.target.value })} />
            </div>
          ))}
          <label className="pos-check">
            <input type="checkbox" checked={igst} onChange={(e) => setIgst(e.target.checked)} /> Doosre state ka customer (IGST)
          </label>
          <div className="pos-row2">
            <div className="pos-field">
              <label className="pos-label">Discount (₹)</label>
              <input className="pos-input" type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} />
            </div>
            <div className="pos-field">
              <label className="pos-label">Payment</label>
              <select className="pos-input" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option>Cash</option><option>UPI</option><option>Card</option>
              </select>
            </div>
          </div>
          <div className="pos-sum">
            <div><span>Subtotal</span><span>{fmt(gross)}</span></div>
            {Number(discount) > 0 && <div><span>Discount</span><span>- {fmt(discount)}</span></div>}
            <div className="grand"><span>Total</span><span>{fmt(total)}</span></div>
          </div>
          {err && <p className="pos-err">⚠ {err}</p>}
          <button className="pos-save" onClick={save} disabled={saving}>
            {saving ? <><Loader2 size={14} className="pos-spin" /> Saving…</> : "Save & Print Bill"}
          </button>
        </div>
      </div>
    </>
  );
}