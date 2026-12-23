"use client";
import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
// import api from "../../../lib/api";
import { api } from "../../../../lib/api";

const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const w = (n) =>
  n < 20 ? ones[n]
  : n < 100 ? tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "")
  : n < 1000 ? ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + w(n % 100) : "")
  : n < 100000 ? w(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + w(n % 1000) : "")
  : n < 10000000 ? w(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + w(n % 100000) : "")
  : w(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + w(n % 10000000) : "");
const inWords = (amt) => {
  const r = Math.floor(amt), p = Math.round((amt - r) * 100);
  return "Rupees " + (r ? w(r) : "Zero") + (p ? " and " + w(p) + " Paise" : "") + " Only";
};
const m = (n) => Number(n || 0).toFixed(2);

export default function BillPage() {
  const { id } = useParams();
  const autoPrint = useSearchParams().get("print");
  const [s, setS] = useState(null);
  const [size, setSize] = useState("thermal"); // "thermal" | "a4"

  useEffect(() => { api.salesApi.get(`${id}`).then((d) => setS(d.sale)); }, [id]);
  useEffect(() => { if (s && autoPrint) setTimeout(() => window.print(), 400); }, [s, autoPrint]);

  const cancel = async () => {
    if (!confirm("Bill cancel karke stock wapas add kar de?")) return;
    const d = await api.salesApi.cancel(id);
    setS(d.sale);
  };

  if (!s) return <p style={{ padding: 30 }}>Loading…</p>;
  const gst = s.shop.gstRegistered;
  const half = m(s.gstTotal / 2);
  const th = size === "thermal";

  return (
    <>
      <style>{`
        .bill{background:#fff;color:#000;margin:0 auto;font-family:Arial,sans-serif;width:${th ? "72mm" : "190mm"};font-size:${th ? "11px" : "13px"};padding:${th ? "4mm" : "10mm"};border:1px solid #ddd;}
        .bill table{width:100%;border-collapse:collapse;}
        .bill th,.bill td{padding:3px 2px;text-align:left;vertical-align:top;}
        .bill .r{text-align:right;}
        .bill hr{border:0;border-top:1px dashed #000;margin:6px 0;}
        .bill .c{text-align:center;}
        @media print{
          @page{size:${th ? "80mm auto" : "A4"};margin:${th ? "0" : "8mm"};}
          body *{visibility:hidden;}
          .bill,.bill *{visibility:visible;}
          .bill{position:absolute;left:0;top:0;border:0;}
          .no-print{display:none!important;}
        }
      `}</style>

      <div className="no-print" style={{ display: "flex", gap: 8, marginBottom: 16, justifyContent: "center" }}>
        <select className="form-select" style={{ width: 160 }} value={size} onChange={(e) => setSize(e.target.value)}>
          <option value="thermal">Thermal (80mm)</option>
          <option value="a4">A4</option>
        </select>
        <button className="btn btn-primary btn-md" onClick={() => window.print()}>Print</button>
        {s.status === "completed" && <button className="btn btn-danger btn-md" onClick={cancel}>Cancel Bill</button>}
      </div>

      <div className="bill">
        <div className="c">
          <b style={{ fontSize: th ? 15 : 20 }}>{s.shop.name}</b><br />
          {s.shop.address}<br />Ph: {s.shop.phone}
          {gst && s.shop.gstin && <><br />GSTIN: {s.shop.gstin}</>}
          <div style={{ marginTop: 4, fontWeight: 600 }}>{gst ? "TAX INVOICE" : "CASH MEMO"}{s.status === "cancelled" ? " (CANCELLED)" : ""}</div>
        </div>
        <hr />
        <table><tbody>
          <tr><td>Bill No: <b>{s.billNo}</b></td><td className="r">{new Date(s.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</td></tr>
          <tr><td colSpan={2}>Customer: {s.customer?.name}{s.customer?.phone ? ` (${s.customer.phone})` : ""}</td></tr>
          {s.customer?.address && <tr><td colSpan={2}>{s.customer.address}</td></tr>}
          {s.customer?.gstin && <tr><td colSpan={2}>GSTIN: {s.customer.gstin}</td></tr>}
        </tbody></table>
        <hr />
        <table>
          <thead><tr><th>Item</th>{gst && !th && <th>HSN</th>}<th className="r">Qty</th><th className="r">Rate</th><th className="r">Amount</th></tr></thead>
          <tbody>
            {s.items.map((it, i) => (
              <tr key={i}>
                <td>{it.name}</td>
                {gst && !th && <td>{it.hsn}</td>}
                <td className="r">{it.qty}</td>
                <td className="r">{m(it.rate)}</td>
                <td className="r">{m(it.rate * it.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <hr />
        <table><tbody>
          {s.discount > 0 && <tr><td>Discount</td><td className="r">- {m(s.discount)}</td></tr>}
          {gst && <>
            <tr><td>Taxable Value</td><td className="r">{m(s.subTotal)}</td></tr>
            {s.igst
              ? <tr><td>IGST</td><td className="r">{m(s.gstTotal)}</td></tr>
              : <><tr><td>CGST</td><td className="r">{half}</td></tr><tr><td>SGST</td><td className="r">{half}</td></tr></>}
          </>}
          <tr style={{ fontSize: th ? 13 : 16 }}><td><b>TOTAL</b></td><td className="r"><b>₹ {m(s.grandTotal)}</b></td></tr>
          <tr><td>Payment</td><td className="r">{s.paymentMode}</td></tr>
        </tbody></table>
        <hr />
        <div style={{ fontSize: th ? 10 : 12 }}>{inWords(s.grandTotal)}</div>
        <hr />
        <div className="c">Thank you! Visit again.<br />{gst ? "Prices GST inclusive. " : ""}Exchange/return as per policy.</div>
      </div>
    </>
  );
}