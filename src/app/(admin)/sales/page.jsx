"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { api } from "../../../lib/api";

const ADMIN = "/sales";
const fmt = (n) => "₹ " + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

const S = `
.sl-card{background:var(--white,#fff);border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);margin-bottom:16px;overflow:hidden;}
.sl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:14px 16px;}
.sl-search{flex:2;min-width:200px;display:flex;align-items:center;gap:8px;border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:0 10px;background:var(--bg,#faf8f5);}
.sl-search input{flex:1;border:none;outline:none;background:none;padding:9px 0;font-size:13px;font-family:inherit;color:var(--dark,#2c1a0e);}
.sl-date{border:1px solid var(--border,#e8e0d4);border-radius:var(--radius,6px);padding:8px 10px;font-size:13px;background:var(--bg,#faf8f5);color:var(--dark,#2c1a0e);font-family:inherit;}
.sl-btn{display:inline-flex;align-items:center;gap:6px;background:var(--dark,#2c1a0e);color:var(--gold-light,#d4af6a);border:none;border-radius:var(--radius,6px);padding:9px 16px;font-size:12px;letter-spacing:.5px;text-decoration:none;cursor:pointer;}
.sl-btn:hover{opacity:.9;}
.sl-summary{font-size:12px;color:var(--text3,#8a7a6a);padding:0 16px 14px;}
.sl-summary b{color:var(--dark,#2c1a0e);}
.sl-wrap{overflow-x:auto;}
.sl-tbl{width:100%;border-collapse:collapse;font-size:13px;}
.sl-tbl th{text-align:left;padding:10px 16px;font-size:10px;letter-spacing:1.2px;text-transform:uppercase;color:var(--text3,#8a7a6a);background:var(--bg,#faf8f5);border-bottom:1px solid var(--border,#e8e0d4);white-space:nowrap;}
.sl-tbl td{padding:12px 16px;border-bottom:1px solid var(--border,#e8e0d4);color:var(--dark,#2c1a0e);vertical-align:middle;}
.sl-tbl tr:last-child td{border-bottom:none;}
.sl-tbl tbody tr:hover{background:var(--gold-pale,#fbf5e6);}
.sl-bill{font-family:monospace;font-size:12px;color:var(--gold,#b8923a);text-decoration:none;font-weight:600;}
.sl-bill:hover{text-decoration:underline;}
.sl-badge{display:inline-block;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:500;}
.sl-badge.completed{background:var(--green-bg,#e6f4ea);color:var(--green,#2e7d32);}
.sl-badge.cancelled{background:var(--red-bg,#fdeaea);color:var(--red,#c62828);}
.sl-empty{text-align:center;color:var(--text3,#8a7a6a);padding:40px 16px!important;}
`;

export default function SalesList() {
  const [data, setData] = useState({ sales: [], summary: { amount: 0, bills: 0 } });
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    const p = {};
    if (search) p.search = search;
    if (from) p.from = from;
    if (to) p.to = to;
    api.salesApi.list(p).then(setData).catch(() => {});
  }, [search, from, to]);

  return (
    <>
      <style>{S}</style>

      <div className="sl-card">
        <div className="sl-bar">
          <div className="sl-search">
            <Search size={13} style={{ color: "var(--text3,#8a7a6a)" }} />
            <input placeholder="Bill no / naam / phone" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <input type="date" className="sl-date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" className="sl-date" value={to} onChange={(e) => setTo(e.target.value)} />
          <Link href={`${ADMIN}/new`} className="sl-btn"><Plus size={14} /> New Sale</Link>
        </div>
        <p className="sl-summary">
          <b>{data.summary.bills}</b> bills · Total <b>{fmt(data.summary.amount)}</b> (cancelled chhod ke)
        </p>
      </div>

      <div className="sl-card">
        <div className="sl-wrap">
          <table className="sl-tbl">
            <thead>
              <tr><th>Bill No</th><th>Date</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th></tr>
            </thead>
            <tbody>
              {data.sales.map((s) => (
                <tr key={s._id} style={{ opacity: s.status === "cancelled" ? 0.55 : 1 }}>
                  <td><Link href={`${ADMIN}/${s._id}`} className="sl-bill">{s.billNo}</Link></td>
                  <td>{new Date(s.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td>{s.customer?.name}{s.customer?.phone ? ` · ${s.customer.phone}` : ""}</td>
                  <td>{s.paymentMode}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(s.grandTotal)}</td>
                  <td><span className={`sl-badge ${s.status}`}>{s.status}</span></td>
                </tr>
              ))}
              {!data.sales.length && (
                <tr><td colSpan={6} className="sl-empty">Abhi koi bill nahi hai</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}