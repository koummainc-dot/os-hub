import React, { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../core/supabase.js";
import FinanceChart from "./FinanceChart.jsx";

const GREEN = "#059669", INK = "#17211D", MUTED = "#718078", LINE = "#E4EBE6", BG = "#F5F8F5";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
function scheduleDueDate(firstDueDate, frequency, index) {
  const [year, month, day] = String(firstDueDate || "").split("-").map(Number);
  if (!year || !month || !day) return firstDueDate;
  if (frequency === "Weekly") {
    return new Date(Date.UTC(year, month - 1, day + 7 * index)).toISOString().slice(0, 10);
  }
  const monthOffset = frequency === "Quarterly" ? 3 * index : frequency === "Yearly" ? 12 * index : index;
  const targetMonth = new Date(Date.UTC(year, month - 1 + monthOffset, 1));
  const targetYear = targetMonth.getUTCFullYear();
  const targetMonthIndex = targetMonth.getUTCMonth();
  const lastDayOfAnchorMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  const targetDay = day === lastDayOfAnchorMonth ? lastDayOfTargetMonth : Math.min(day, lastDayOfTargetMonth);
  return new Date(Date.UTC(targetYear, targetMonthIndex, targetDay)).toISOString().slice(0, 10);
}
const money = (v, c = "EGP") => { try { return new Intl.NumberFormat("ar-EG", { style: "currency", currency: c, maximumFractionDigits: 2 }).format(Number(v || 0)); } catch { return String(v || 0) + " " + c; } };
const input = { width: "100%", minWidth: 0, boxSizing: "border-box", border: "1px solid #D8E2DB", borderRadius: 9, padding: "10px 11px", background: "#fff", color: INK, font: "inherit", fontSize: 13 };
function Field({ label, children }) { return <label style={{ display: "grid", gap: 6, color: "#46544B", fontSize: 12, fontWeight: 700 }}>{label}{children}</label>; }
function Btn({ children, secondary, ...props }) { return <button {...props} style={{ border: secondary ? "1px solid " + LINE : "1px solid " + GREEN, background: secondary ? "#fff" : GREEN, color: secondary ? INK : "#fff", borderRadius: 9, padding: "10px 13px", fontWeight: 750, cursor: props.disabled ? "not-allowed" : "pointer", opacity: props.disabled ? .6 : 1, fontFamily: "inherit", fontSize: 12 }}>{children}</button>; }
function Card({ children }) { return <div style={{ background: "#fff", border: "1px solid " + LINE, borderRadius: 14, padding: 16 }}>{children}</div>; }

export default function FinanceDebts({ ws, access, isDemo = false, currencies = [], openCreate = false, onCreateHandled, onRequestAdd }) {
  const [debts, setDebts] = useState([]), [movements, setMovements] = useState([]), [accounts, setAccounts] = useState([]), [installments, setInstallments] = useState([]);
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [showCreate, setShowCreate] = useState(false), [payDebt, setPayDebt] = useState(null), [createStep, setCreateStep] = useState(1);
  const [debtSearch,setDebtSearch]=useState("");
  const [debtStatusFilter,setDebtStatusFilter]=useState("all");
  const [form, setForm] = useState({ name: "", counterparty: "", lender_name: "", borrower_name: "", direction: "IOwe", principal: "", currency: "EGP", start_date: today(), end_date: "", repayment_type: "Installments", due_date: today(), due_day: String(Number(today().slice(8, 10))), interest_method: "None", interest_rate: "0", interest_calculation: "Simple", interest_period: "Annual", disbursement_account_id: "", schedule_count: "0", schedule_first_due_date: today(), schedule_frequency: "Monthly" });
  const [payment, setPayment] = useState({ account_id: "", principal: "", interest: "0", fees: "0", local_date: today(), reason: "", installment_id: "" });
  const debtCreateKeyRef = useRef(null);
  const debtPaymentKeyRef = useRef(null);
  const canEdit = !isDemo && (access?.level === "edit" || access?.manage || access?.owner);

  const load = useCallback(async () => {
    if (!ws?.id || isDemo) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [d, m, a, ins] = await Promise.all([
        supabase.from("finance_debts").select("*").eq("workspace_id", ws.id).order("created_at", { ascending: false }),
        supabase.from("finance_debt_movements").select("*").eq("workspace_id", ws.id).is("reversed_at", null).order("local_date", { ascending: false }).limit(300),
        supabase.from("finance_accounts").select("id,name,currency,nature,status").eq("workspace_id", ws.id).order("name"),
        supabase.from("finance_debt_installments").select("*").eq("workspace_id", ws.id).order("due_date")
      ]);
      if (d.error) throw d.error;
      if (m.error) throw m.error;
      if (a.error) throw a.error;
      if (ins.error) throw ins.error;
      setDebts(d.data || []); setMovements(m.data || []); setAccounts(a.data || []); setInstallments(ins.data || []);
    } catch (e) { setError(e?.message || "تعذّر تحميل بيانات الديون"); }
    finally { setLoading(false); }
  }, [ws?.id, isDemo]);
  useEffect(() => { load(); }, [load]);
 useEffect(()=>{if(openCreate){setShowCreate(true);setCreateStep(1);onCreateHandled?.();}},[openCreate]);

  const filteredDebts=debts.filter(d=>(debtStatusFilter==="all"||d.lifecycle===debtStatusFilter)&&(!debtSearch||[d.name,d.counterparty,d.lender_name,d.borrower_name].filter(Boolean).join(" ").toLowerCase().includes(debtSearch.trim().toLowerCase())));
  const metrics = (d) => {
    const ms = movements.filter(m => m.debt_id === d.id);
    const principalPaid = ms.reduce((s,m) => s + (m.kind === "Payment" ? Number(m.principal || 0) : 0), 0);
    const interestFees = ms.reduce((s,m) => s + (m.kind === "Payment" ? Number(m.interest || 0) + Number(m.fees || 0) : m.kind === "InterestCharge" || m.kind === "LateFee" ? Number(m.interest || 0) + Number(m.fees || 0) : 0), 0);
    return { paid: principalPaid, remaining: Math.max(0, Number(d.principal_amount || 0) - principalPaid), interestFees };
  };
  const debtChartRows=debts.map(d=>{const m=metrics(d);return {id:d.id,label:d.name,value:Number(d.principal_amount)>0?Math.max(0,Math.min(100,m.paid/Number(d.principal_amount)*100)):0};});
  async function createDebt(e) {
    e.preventDefault(); if (!canEdit || saving) return;
    if (!(Number(form.principal) > 0) || !/^[A-Z]{3}$/.test(form.currency) || !form.start_date || (form.end_date && form.end_date < form.start_date) || Number(form.interest_rate || 0) < 0 || (form.interest_method === "None" && Number(form.interest_rate || 0) !== 0)) { setError("راجع مبلغ الدين والعملة والتواريخ ومعدل الفائدة."); return; }
    if (form.repayment_type === "OneTime" && (!form.due_date || form.due_date < form.start_date)) { setError("حدد تاريخ استحقاق صحيحًا بعد تاريخ بداية الدين."); return; }
    if (form.repayment_type === "MonthlyDay" && (!Number(form.due_day) || Number(form.due_day) < 1 || Number(form.due_day) > 31)) { setError("حدد يوم استحقاق من 1 إلى 31."); return; }
    setSaving(true); setError("");
    try {
      const count = form.repayment_type === "OneTime" ? 1 : Math.max(0, Math.min(600, Number.parseInt(form.schedule_count || "0", 10) || 0));
      const principalCents = Math.round(Number(form.principal) * 100);
      const firstDue = form.repayment_type === "OneTime" ? form.due_date : form.schedule_first_due_date;
      if (count > 0 && !firstDue) { setError("حدد تاريخ الاستحقاق أو أول قسط."); return; }
      const anchorDate = form.repayment_type === "MonthlyDay" && form.due_day ? (() => { const [y,m] = firstDue.split("-").map(Number); const day = Math.min(Number(form.due_day), new Date(Date.UTC(y,m,0)).getUTCDate()); return String(y).padStart(4,"0")+"-"+String(m).padStart(2,"0")+"-"+String(day).padStart(2,"0"); })() : firstDue;
      const effectiveFrequency = form.repayment_type === "MonthlyDay" ? "Monthly" : form.schedule_frequency;
      const periodsPerYear = effectiveFrequency === "Weekly" ? 52 : effectiveFrequency === "Quarterly" ? 4 : effectiveFrequency === "Yearly" ? 1 : 12;
      const rateInput = Number(form.interest_rate || 0);
      const annualRate = form.interest_period === "Annual" ? rateInput : rateInput * 12;
      const periodRate = annualRate / periodsPerYear / 100;
      let principalRemaining = Number(form.principal);
      const installmentsPayload = count > 0 ? Array.from({ length: count }, (_, i) => {
        const dueDate = form.repayment_type === "OneTime" ? form.due_date : scheduleDueDate(anchorDate, effectiveFrequency, i);
        const cents = Math.floor(principalCents / count) + (i === count - 1 ? principalCents - Math.floor(principalCents / count) * count : 0);
        const principalPart = cents / 100;
        const interestBase = form.interest_method === "Declining" ? principalRemaining : Number(form.principal);
        const interestAmount = form.interest_method === "None" ? 0 : form.repayment_type === "OneTime"
          ? (form.interest_calculation === "Compound" ? interestBase * (Math.pow(1 + periodRate, Math.max(1, Math.ceil((new Date(form.due_date+"T00:00:00Z")-new Date(form.start_date+"T00:00:00Z"))/86400000/30))) - 1) : interestBase * periodRate * Math.max(1, Math.ceil((new Date(form.due_date+"T00:00:00Z")-new Date(form.start_date+"T00:00:00Z"))/86400000/30)))
          : interestBase * periodRate;
        principalRemaining = Math.max(0, principalRemaining - principalPart);
        return { due_date: dueDate, principal: (cents / 100).toFixed(2), interest: (Math.round(interestAmount * 100) / 100).toFixed(2), fees: "0" };
      }) : [];
      const finalDueDate = installmentsPayload.length ? installmentsPayload[installmentsPayload.length - 1].due_date : (form.end_date || null);
      if (form.end_date && finalDueDate && form.end_date < finalDueDate) { setError("تاريخ نهاية الدين يجب أن يكون في أو بعد آخر تاريخ استحقاق."); return; }
      const idempotencyKey = debtCreateKeyRef.current || (debtCreateKeyRef.current = "debt-create-" + crypto.randomUUID());
      const p = { workspace_id: ws.id, name: form.name.trim() || (form.direction === "IOwe" ? "دين مستحق عليّ" : "مبلغ مستحق لي"), counterparty: form.counterparty.trim() || null, lender_name: form.lender_name.trim() || null, borrower_name: form.borrower_name.trim() || null, direction: form.direction, principal: String(form.principal), currency: form.currency, start_date: form.start_date, end_date: form.end_date || finalDueDate, due_date: form.repayment_type === "OneTime" ? form.due_date : null, due_day: form.repayment_type === "MonthlyDay" ? Number(form.due_day) : null, repayment_type: form.repayment_type, interest_method: form.interest_method, interest_rate: String(rateInput), interest_calculation: form.interest_calculation, interest_period: form.interest_period, disbursement_account_id: form.disbursement_account_id || null, installments: installmentsPayload, idempotency_key: idempotencyKey };
      const { error: err } = await supabase.rpc("fin_debt_create", { p });
      if (err) throw err;
      debtCreateKeyRef.current = null;
      setNotice("تم تسجيل الدين بنجاح."); setShowCreate(false); setForm({ name: "", counterparty: "", lender_name: "", borrower_name: "", direction: "IOwe", principal: "", currency: "EGP", start_date: today(), end_date: "", repayment_type: "Installments", due_date: today(), due_day: String(Number(today().slice(8, 10))), interest_method: "None", interest_rate: "0", interest_calculation: "Simple", interest_period: "Annual", disbursement_account_id: "", schedule_count: "0", schedule_first_due_date: today(), schedule_frequency: "Monthly" }); await load();
    } catch (e) { setError(e?.message || "تعذّر تسجيل الدين"); }
    finally { setSaving(false); }
  }
  async function recordPayment(e) {
    e.preventDefault(); if (!canEdit || saving || !payDebt) return;
    if (!payment.account_id || Number(payment.principal || 0) < 0 || Number(payment.interest || 0) < 0 || Number(payment.fees || 0) < 0 || (Number(payment.principal || 0) + Number(payment.interest || 0) + Number(payment.fees || 0) <= 0)) { setError("اختر الحساب وأدخل مبلغ سداد موجبًا."); return; }
    setSaving(true); setError("");
    try {
      const idempotencyKey = debtPaymentKeyRef.current || (debtPaymentKeyRef.current = "debt-payment-" + crypto.randomUUID());
    const p = { workspace_id: ws.id, debt_id: payDebt.id, account_id: payment.account_id, principal: String(payment.principal || 0), interest: String(payment.interest || 0), fees: String(payment.fees || 0), installment_id: payment.installment_id || null, local_date: payment.local_date, reason: payment.reason.trim() || null, idempotency_key: idempotencyKey };
      const { error: err } = await supabase.rpc("fin_debt_payment", { p });
      if (err) throw err;
      debtPaymentKeyRef.current = null;
      setNotice("تم تسجيل السداد وربطه بالحركات المالية."); setPayDebt(null); setPayment({ account_id: "", principal: "", interest: "0", fees: "0", local_date: today(), reason: "", installment_id: "" }); await load();
    } catch (e) { setError(e?.message || "تعذّر تسجيل السداد"); }
    finally { setSaving(false); }
  }
  async function closeDebt(d) {
    if (!canEdit || saving) return;
    const remaining = metrics(d).remaining;
    const to = remaining <= 0 ? "Closed" : "Cancelled";
    const reason = globalThis.prompt(to === "Closed" ? "سبب إغلاق الدين (اختياري)" : "لا يمكن إلغاء دين له سداد مسجل. إذا كان الرصيد قائمًا، عالج الرصيد أولًا. اكتب سبب الإلغاء");
    if (reason === null) return;
    if (to === "Cancelled" && movements.some(m => m.debt_id === d.id && m.kind === "Payment")) { setError("لا يمكن إلغاء دين له دفعات مسجلة؛ يلزم عكس الدفعات عبر إجراء معتمد أولًا."); return; }
    if (to === "Closed" && remaining > 0) { setError("لا يمكن إغلاق دين له رصيد متبقٍ. يلزم تسجيل التسوية أو الشطب عبر الإجراء المحاسبي."); return; }
    setSaving(true); setError("");
    try {
      const { error: err } = await supabase.rpc("fin_debt_set_lifecycle", { p: { workspace_id: ws.id, debt_id: d.id, to, reason: reason.trim() || null } });
      if (err) throw err;
      setNotice(to === "Closed" ? "تم إغلاق الدين." : "تم إلغاء الدين."); await load();
    } catch (e) { setError(e?.message || "تعذّر تغيير حالة الدين"); }
    finally { setSaving(false); }
  }

  if (isDemo) return <Card><h3 style={{ marginTop: 0 }}>الديون والأقساط</h3><p style={{ color: "#92400E", fontSize: 13 }}>وضع العرض التجريبي للقراءة فقط؛ لن تُحفظ بيانات حقيقية.</p></Card>;
  return <div style={{ display: "grid", gap: 14 }}>
    {notice && <div role="status" style={{ background: "#ECFDF3", color: "#067647", padding: 11, borderRadius: 10, fontSize: 12 }}>{notice}</div>}
    {error && <div role="alert" style={{ background: "#FEF3F2", color: "#B42318", padding: 11, borderRadius: 10, fontSize: 12 }}>{error}<button onClick={() => setError("")} style={{ float: "left", border: 0, background: "transparent", cursor: "pointer" }}>×</button></div>}
    <style>{`.finance-debt-card{border:1px solid #E1EAE3;border-radius:17px;padding:17px;background:linear-gradient(145deg,#fff,#F8FBF8);transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}.finance-debt-card:hover{transform:translateY(-2px);border-color:#BFD9CB;box-shadow:0 12px 25px rgba(24,44,32,.065)}.finance-debt-metric{border:1px solid #E1EAE3;background:#fff;border-radius:14px;padding:14px}.finance-debt-metric b{display:block;font-size:24px;font-weight:950;margin-top:6px}@media(max-width:520px){.finance-debt-card{padding:13px}}`}</style>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:9}}>
    <div className="finance-debt-metric"><span style={{fontSize:10,color:MUTED}}>إجمالي السجلات</span><b>{debts.length}</b><span style={{fontSize:10,color:MUTED}}>دين أو مبلغ مستحق</span></div>
    <div className="finance-debt-metric"><span style={{fontSize:10,color:MUTED}}>ديون نشطة</span><b>{debts.filter(d=>d.lifecycle==="Active"&&d.direction==="IOwe").length}</b><span style={{fontSize:10,color:MUTED}}>التزامات قائمة عليك</span></div>
    <div className="finance-debt-metric"><span style={{fontSize:10,color:MUTED}}>مبالغ مستحقة لك</span><b>{debts.filter(d=>d.lifecycle==="Active"&&d.direction==="OwedToMe").length}</b><span style={{fontSize:10,color:MUTED}}>مطالبات قائمة</span></div>
    <div className="finance-debt-metric"><span style={{fontSize:10,color:MUTED}}>أقساط متأخرة</span><b style={{color:"#B42318"}}>{installments.filter(i=>i.due_date<today()&&!movements.some(m=>m.installment_id===i.id&&m.kind==="Payment")).length}</b><span style={{fontSize:10,color:MUTED}}>تحتاج متابعة</span></div>
   </div>
   <Card><div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}><div><h3 style={{ margin: 0 }}>الديون والأقساط</h3><p style={{ margin: "6px 0 0", color: MUTED, fontSize: 12 }}>إدارة ما عليك وما لك، مع تسجيل السداد كحركات دفتر مالية مرتبطة بالدين.</p></div>{canEdit && <Btn onClick={() => onRequestAdd ? onRequestAdd() : setShowCreate(v => !v)}>＋ تسجيل دين</Btn>}</div><FinanceChart title="نسبة سداد أصل الدين" rows={debtChartRows} valueLabel={v=>v.toFixed(0)+"%"}/><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:8,marginTop:12}}><input value={debtSearch} onChange={e=>setDebtSearch(e.target.value)} placeholder="ابحث باسم الدين أو الطرف" style={input}/><select value={debtStatusFilter} onChange={e=>setDebtStatusFilter(e.target.value)} style={input}><option value="all">كل الحالات</option><option value="Active">نشط</option><option value="Closed">مغلق</option><option value="Cancelled">ملغي</option></select></div>
      {loading ? <p style={{ color: MUTED, textAlign: "center", padding: 20 }}>جارٍ تحميل الديون…</p> : !debts.length ? <div style={{ padding: 35, textAlign: "center", color: MUTED }}><div style={{ fontSize: 28 }}>🤝</div><b>لا توجد ديون مسجلة</b><p style={{ fontSize: 12 }}>أضف دينًا عليك أو مبلغًا مستحقًا لك.</p></div> : <div style={{ display: "grid", gap: 10, marginTop: 15 }}>{filteredDebts.map(d => { const m = metrics(d); const active = d.lifecycle === "Active"; const pct = Number(d.principal_amount) > 0 ? Math.min(100, m.paid / Number(d.principal_amount) * 100) : 0; return <div key={d.id} className="finance-debt-card">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><div><b style={{ fontSize: 14 }}>{d.name}</b><div style={{ color: MUTED, fontSize: 11, marginTop: 4 }}>{d.direction === "IOwe" ? "المقرض: " + (d.lender_name || d.counterparty || "غير محدد") : "المقترض: " + (d.borrower_name || d.counterparty || "غير محدد")} · بدأ {d.start_date}{d.end_date ? " · النهاية " + d.end_date : ""}{d.repayment_type === "OneTime" && d.due_date ? " · استحقاق " + d.due_date : d.repayment_type === "MonthlyDay" && d.due_day ? " · يوم الاستحقاق الشهري " + d.due_day : ""}</div><div style={{color:MUTED,fontSize:11,marginTop:4}}>الفائدة: {({None:"بدون فائدة",Fixed:"ثابتة",Declining:"متناقصة"})[d.interest_method]||d.interest_method} {d.interest_method !== "None" ? " · "+Number(d.interest_rate||0)+"% "+(d.interest_period==="Monthly"?"شهريًا":"سنويًا")+" · "+(d.interest_calculation==="Compound"?"مركبة":"بسيطة") : ""}</div></div><span style={{ background: active ? "#ECFDF3" : "#F2F4F7", color: active ? "#067647" : MUTED, borderRadius: 999, padding: "5px 9px", fontSize: 11, fontWeight: 800 }}>{({ Active: "نشط", Closed: "مغلق", Cancelled: "ملغي" })[d.lifecycle] || d.lifecycle}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(125px,1fr))", gap: 9, marginTop: 16 }}><div style={{background:"#F3F6F3",borderRadius:11,padding:12}}><div style={{ color: MUTED, fontSize: 10 }}>أصل الدين</div><b style={{fontSize:15,display:"block",marginTop:5}}>{money(d.principal_amount,d.currency)}</b></div><div style={{background:"#EDF5EF",borderRadius:11,padding:12}}><div style={{ color: MUTED, fontSize: 10 }}>المسدّد من الأصل</div><b style={{fontSize:15,display:"block",marginTop:5,color:"#176B4D"}}>{money(m.paid,d.currency)}</b></div><div style={{background:"#FFF7E3",borderRadius:11,padding:12}}><div style={{ color: MUTED, fontSize: 10 }}>المتبقي من الأصل</div><b style={{fontSize:15,display:"block",marginTop:5,color:m.remaining>0?"#B54708":"#047857"}}>{money(m.remaining,d.currency)}</b></div></div>
        <div style={{ height: 7, borderRadius: 99, background: "#EEF2EF", overflow: "hidden", marginTop: 12 }}><div style={{ width: pct + "%", height: "100%", background: GREEN, borderRadius: 99 }} /></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>{canEdit && active && <Btn onClick={() => { setPayDebt(d); setPayment({ account_id: "", principal: String(m.remaining), interest: "0", fees: "0", local_date: today(), reason: "", installment_id: "" }); }}>＋ تسجيل سداد</Btn>}{canEdit && active && m.remaining === 0 && <Btn secondary onClick={() => closeDebt(d)} disabled={saving}>إغلاق الدين</Btn>}{canEdit && active && m.paid === 0 && <Btn secondary onClick={() => closeDebt(d)} disabled={saving}>إلغاء الدين</Btn>}</div>
        {installments.some(i => i.debt_id === d.id) && <div style={{ marginTop: 14, borderTop: "1px solid " + LINE, paddingTop: 12 }}><b style={{ fontSize: 12 }}>جدول الأقساط</b><div style={{ display: "grid", gap: 6, marginTop: 8 }}>{installments.filter(i => i.debt_id === d.id).map(i => { const paid = movements.some(mv => mv.installment_id === i.id && mv.kind === "Payment"); const overdue = !paid && i.due_date < today(); return <div key={i.id} style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto auto", gap: 10, alignItems: "center", fontSize: 11, padding: "7px 0", borderBottom: "1px solid #F0F3F1" }}><span>#{i.seq} · {i.due_date}</span><b>{money(i.principal_due, d.currency)}</b><span style={{ color: paid ? "#047857" : overdue ? "#B42318" : MUTED }}>{paid ? "مسدد" : overdue ? "متأخر" : "قادم"}</span></div>; })}</div></div>}
      </div>; })}</div>}
    </Card>
    {showCreate && <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget){setShowCreate(false);setCreateStep(1);}}} style={{position:"fixed",inset:0,zIndex:1400,background:"rgba(20,37,29,.72)",display:"grid",placeItems:"center",padding:16}}>
      <div role="dialog" aria-modal="true" aria-label="تسجيل دين جديد" style={{width:"min(760px,100%)",maxHeight:"calc(100vh - 32px)",overflowY:"auto",background:"#fff",borderRadius:18,padding:18,boxShadow:"0 18px 60px rgba(0,0,0,.2)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12}}>
          <div><h3 style={{margin:"0 0 4px"}}>تسجيل دين جديد</h3><div style={{color:MUTED,fontSize:11}}>الخطوة {createStep} من 5</div></div>
          <button type="button" onClick={()=>{setShowCreate(false);setCreateStep(1);}} style={{border:0,background:"transparent",fontSize:24,cursor:"pointer"}}>×</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,minmax(0,1fr))",gap:6,margin:"14px 0 16px"}}>
          {["النوع والطرف","المبلغ","السداد والفائدة","الحساب","المراجعة"].map((label,i)=><div key={label} style={{height:6,borderRadius:99,background:i+1<=createStep?GREEN:"#E8EEEA"}} title={label} />)}
        </div>
        <Card>
          <form onSubmit={createDebt} style={{display:"grid",gap:14}}>
            {createStep===1 && <div style={{display:"grid",gap:12}}>
              <div style={{background:"#F7FAF8",border:"1px solid "+LINE,borderRadius:10,padding:11,fontSize:12,color:MUTED}}>ابدأ بتحديد نوع الدين والطرف. لن تظهر لك تفاصيل الأقساط والفائدة إلا في الخطوات التالية.</div>
              <Field label="الاتجاه"><select style={input} value={form.direction} onChange={e=>setForm({...form,direction:e.target.value,disbursement_account_id:""})}><option value="IOwe">دين عليّ</option><option value="OwedToMe">مبلغ مستحق لي</option></select></Field>
              <Field label="اسم الدين (اختياري)"><input style={input} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="مثال: قرض السيارة" /></Field>
              {form.direction==="IOwe"
                ? <Field label="المقرض"><input style={input} value={form.lender_name} onChange={e=>setForm({...form,lender_name:e.target.value,counterparty:e.target.value})} placeholder="اسم الشخص أو الجهة التي أقترضت منها" /></Field>
                : <Field label="المقترض"><input style={input} value={form.borrower_name} onChange={e=>setForm({...form,borrower_name:e.target.value,counterparty:e.target.value})} placeholder="اسم الشخص أو الجهة المدينة لك" /></Field>}
            </div>}

            {createStep===2 && <div style={{display:"grid",gap:12}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:12}}>
                <Field label="أصل الدين *"><input required type="number" min="0.01" step="0.01" style={input} value={form.principal} onChange={e=>setForm({...form,principal:e.target.value})} /></Field>
                <Field label="العملة"><select required style={input} value={form.currency} onChange={e=>setForm({...form,currency:e.target.value})}>{!currencies.some(c=>c.currency===form.currency)&&form.currency&&<option value={form.currency}>{form.currency} · العملة الحالية</option>}{currencies.filter(c=>c.is_active).map(c=><option key={c.currency} value={c.currency}>{c.currency} · {c.display_name}</option>)}</select></Field>
                <Field label="تاريخ بدء الدين"><input required type="date" style={input} value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})} /></Field>
              </div>
            </div>}

            {createStep===3 && <div style={{display:"grid",gap:12}}>
              <Field label="نظام السداد"><select required style={input} value={form.repayment_type} onChange={e=>setForm({...form,repayment_type:e.target.value,schedule_count:e.target.value==="OneTime"?"1":form.schedule_count})}><option value="OneTime">مرة واحدة في تاريخ محدد</option><option value="Installments">أقساط بجدول محدد</option><option value="MonthlyDay">استحقاق شهري في يوم محدد</option></select></Field>
              {form.repayment_type==="OneTime" && <Field label="تاريخ الاستحقاق *"><input required type="date" min={form.start_date} style={input} value={form.due_date} onChange={e=>setForm({...form,due_date:e.target.value})} /></Field>}
              {form.repayment_type!=="OneTime" && <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12}}>
                <Field label="عدد الأقساط *"><input required type="number" min="1" max="600" step="1" style={input} value={form.schedule_count} onChange={e=>setForm({...form,schedule_count:e.target.value})} /></Field>
                <Field label="تاريخ أول قسط"><input required type="date" style={input} value={form.schedule_first_due_date} onChange={e=>setForm({...form,schedule_first_due_date:e.target.value})} /></Field>
                <Field label="تكرار الأقساط"><select disabled={form.repayment_type==="MonthlyDay"} style={input} value={form.repayment_type==="MonthlyDay"?"Monthly":form.schedule_frequency} onChange={e=>setForm({...form,schedule_frequency:e.target.value})}><option value="Monthly">شهري</option><option value="Weekly">أسبوعي</option><option value="Quarterly">ربع سنوي</option><option value="Yearly">سنوي</option></select></Field>
                {form.repayment_type==="MonthlyDay" && <Field label="يوم الاستحقاق الشهري"><input required type="number" min="1" max="31" style={input} value={form.due_day} onChange={e=>setForm({...form,due_day:e.target.value})} /></Field>}
              </div>}
              <div style={{borderTop:"1px solid "+LINE,paddingTop:12,display:"grid",gap:12}}>
                <Field label="نوع الفائدة"><select style={input} value={form.interest_method} onChange={e=>setForm({...form,interest_method:e.target.value,interest_rate:e.target.value==="None"?"0":form.interest_rate})}><option value="None">بدون فائدة</option><option value="Fixed">ثابتة على أصل الدين</option><option value="Declining">متناقصة على الرصيد المتبقي</option></select></Field>
                {form.interest_method!=="None" && <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:12}}>
                  <Field label="معدل الفائدة (%)"><input required type="number" min="0" step="0.0001" style={input} value={form.interest_rate} onChange={e=>setForm({...form,interest_rate:e.target.value})} /></Field>
                  <Field label="دورية المعدل"><select style={input} value={form.interest_period} onChange={e=>setForm({...form,interest_period:e.target.value})}><option value="Annual">سنوي</option><option value="Monthly">شهري</option></select></Field>
                  <Field label="طريقة الاحتساب"><select style={input} value={form.interest_calculation} onChange={e=>setForm({...form,interest_calculation:e.target.value})}><option value="Simple">بسيطة</option><option value="Compound">مركبة</option></select></Field>
                </div>}
              </div>
            </div>}

            {createStep===4 && <div style={{display:"grid",gap:12}}>
              <div style={{background:"#F7FAF8",border:"1px solid "+LINE,borderRadius:10,padding:11,fontSize:12,color:MUTED}}>اختياري: اختر الحساب الذي صُرف منه مبلغ الدين لإنشاء حركة الصرف تلقائيًا. يمكنك تركه بدون حركة.</div>
              <Field label="حساب صرف المبلغ (اختياري)"><select style={input} value={form.disbursement_account_id} onChange={e=>setForm({...form,disbursement_account_id:e.target.value})}><option value="">عدم إنشاء حركة صرف تلقائية</option>{accounts.filter(a=>a.status==="Active"&&a.currency===form.currency&&(form.direction==="IOwe"?a.nature!=="LIABILITY":true)).map(a=><option key={a.id} value={a.id}>{a.name} · {a.currency}</option>)}</select></Field>
            </div>}

            {createStep===5 && <div style={{display:"grid",gap:12}}>
              <div style={{background:"#F7FAF8",border:"1px solid "+LINE,borderRadius:10,padding:13}}>
                <b style={{fontSize:13}}>مراجعة قبل الحفظ</b>
                <div style={{display:"grid",gap:8,marginTop:12,fontSize:12}}>
                  <div><span style={{color:MUTED}}>النوع: </span>{form.direction==="IOwe"?"دين عليّ":"مبلغ مستحق لي"}</div>
                  <div><span style={{color:MUTED}}>الطرف: </span>{form.direction==="IOwe"?(form.lender_name||form.counterparty||"غير محدد"):(form.borrower_name||form.counterparty||"غير محدد")}</div>
                  <div><span style={{color:MUTED}}>المبلغ: </span>{money(form.principal,form.currency)}</div>
                  <div><span style={{color:MUTED}}>السداد: </span>{form.repayment_type==="OneTime"?"مرة واحدة · "+form.due_date:form.repayment_type==="MonthlyDay"?"شهري · يوم "+form.due_day:(form.schedule_count||"0")+" قسط · "+form.schedule_frequency}</div>
                  <div><span style={{color:MUTED}}>الفائدة: </span>{form.interest_method==="None"?"بدون فائدة":form.interest_rate+"% · "+(form.interest_period==="Monthly"?"شهري":"سنوي")+" · "+(form.interest_calculation==="Compound"?"مركبة":"بسيطة")}</div>
                  <div><span style={{color:MUTED}}>الحساب: </span>{accounts.find(a=>a.id===form.disbursement_account_id)?.name||"بدون حركة صرف تلقائية"}</div>
                </div>
              </div>
              {(form.repayment_type==="OneTime"||Number(form.schedule_count)>0) && <div style={{background:"#F0FDF4",border:"1px solid #BBF7D0",borderRadius:10,padding:11,fontSize:12,color:"#166534"}}>سيُنشأ {form.repayment_type==="OneTime"?"استحقاق واحد":Math.min(600,Math.max(1,Number.parseInt(form.schedule_count||"1",10)||1))+" قسطًا"} مع ضبط فرق التقريب في أصل الدين. تُقدّر الفائدة في الجدول حسب نوعها ومعدلها المدخل، وتظل الدفعات الفعلية هي المرجع المحاسبي.</div>}
            </div>}

            <div style={{display:"flex",gap:8,justifyContent:"space-between",flexWrap:"wrap"}}>
              <Btn type="button" secondary onClick={()=>createStep===1?setShowCreate(false):setCreateStep(s=>s-1)}>← {createStep===1?"إلغاء":"السابق"}</Btn>
              {createStep<5 ? <Btn type="button" onClick={()=>{
                if(createStep===2 && !(Number(form.principal)>0)) { setError("أدخل أصل الدين قبل المتابعة."); return; }
                if(createStep===2 && (!form.start_date || (form.end_date&&form.end_date<form.start_date))) { setError("تحقق من تاريخ بداية الدين."); return; }
                if(createStep===3 && form.repayment_type==="OneTime" && (!form.due_date||form.due_date<form.start_date)) { setError("حدد تاريخ استحقاق صحيحًا."); return; }
                if(createStep===3 && form.repayment_type!=="OneTime" && (!(Number(form.schedule_count)>0)||!form.schedule_first_due_date)) { setError("حدد عدد الأقساط وتاريخ أول قسط."); return; }
                if(createStep===3 && form.repayment_type==="MonthlyDay" && (!(Number(form.due_day)>=1&&Number(form.due_day)<=31))) { setError("حدد يوم استحقاق من 1 إلى 31."); return; }
                setError(""); setCreateStep(s=>s+1);
              }}>التالي →</Btn> : <Btn type="submit" disabled={saving}>{saving?"جارٍ التسجيل…":"حفظ الدين"}</Btn>}
            </div>
          </form>
        </Card>
      </div>
    </div>}
    {payDebt && <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setPayDebt(null);}} style={{position:"fixed",inset:0,zIndex:1400,background:"rgba(20,37,29,.72)",display:"grid",placeItems:"center",padding:16}}><div role="dialog" aria-modal="true" aria-label="تسجيل سداد" style={{width:"min(700px,100%)",maxHeight:"calc(100vh - 32px)",overflowY:"auto",background:"#fff",borderRadius:18,padding:18,boxShadow:"0 18px 60px rgba(0,0,0,.2)"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><h3 style={{ marginTop: 0 }}>تسجيل سداد — {payDebt.name}</h3><button type="button" onClick={()=>setPayDebt(null)} style={{border:0,background:"transparent",fontSize:24,cursor:"pointer"}}>×</button></div><Card><p style={{ color: MUTED, fontSize: 12 }}>سيتم إنشاء الحركات المحاسبية اللازمة من خلال خدمة الدين؛ لا تسجّل حركة مكررة يدويًا.</p><form onSubmit={recordPayment} style={{ display: "grid", gap: 12 }}><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12 }}>
      <Field label="القسط (اختياري)"><select style={input} value={payment.installment_id} onChange={e => { const id = e.target.value; const ins = installments.find(i => i.id === id); setPayment({ ...payment, installment_id: id, principal: ins ? String(ins.principal_due) : String(metrics(payDebt).remaining), interest: ins ? String(ins.interest_due) : "0", fees: ins ? String(ins.fees_due) : "0", local_date: ins?.due_date || payment.local_date }); }}><option value="">سداد يدوي / بدون ربط بقسط</option>{installments.filter(i => i.debt_id === payDebt.id && !movements.some(mv => mv.installment_id === i.id && mv.kind === "Payment")).map(i => <option key={i.id} value={i.id}>#{i.seq} · {i.due_date} · {money(i.principal_due, payDebt.currency)}</option>)}</select></Field>
      <Field label="حساب السداد *"><select required style={input} value={payment.account_id} onChange={e => setPayment({ ...payment, account_id: e.target.value })}><option value="">اختر الحساب</option>{accounts.filter(a => a.status === "Active" && a.currency === payDebt.currency && (payDebt.direction === "IOwe" ? a.nature !== "LIABILITY" : true)).map(a => <option key={a.id} value={a.id}>{a.name} · {a.currency}</option>)}</select></Field>
      <Field label="سداد أصل الدين"><input type="number" min="0" step="0.01" style={input} value={payment.principal} onChange={e => setPayment({ ...payment, principal: e.target.value })} /></Field>
      <Field label="الفائدة"><input type="number" min="0" step="0.01" style={input} value={payment.interest} onChange={e => setPayment({ ...payment, interest: e.target.value })} /></Field>
      <Field label="الرسوم"><input type="number" min="0" step="0.01" style={input} value={payment.fees} onChange={e => setPayment({ ...payment, fees: e.target.value })} /></Field>
      <Field label="تاريخ السداد"><input type="date" required style={input} value={payment.local_date} onChange={e => setPayment({ ...payment, local_date: e.target.value })} /></Field>
      <Field label="ملاحظة / مرجع"><input style={input} value={payment.reason} onChange={e => setPayment({ ...payment, reason: e.target.value })} /></Field>
    </div><div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}><Btn type="button" secondary onClick={() => setPayDebt(null)}>إلغاء</Btn><Btn type="submit" disabled={saving}>{saving ? "جارٍ التسجيل…" : "تأكيد السداد"}</Btn></div></form></Card></div></div>}
    <Card><h4 style={{ margin: "0 0 10px" }}>آخر حركات الديون</h4>{movements.length ? <div style={{ display: "grid", gap: 8 }}>{movements.slice(0, 15).map(m => { const d = debts.find(x => x.id === m.debt_id); return <div key={m.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, borderBottom: "1px solid " + LINE, padding: "8px 0", fontSize: 12 }}><span><b>{d?.name || "دين"}</b><span style={{ color: MUTED }}> · {m.local_date} · {m.kind === "Payment" ? "سداد" : m.kind}</span></span><b>{money(Number(m.principal || 0) + Number(m.interest || 0) + Number(m.fees || 0), d?.currency || "EGP")}</b></div>; })}</div> : <p style={{ color: MUTED, fontSize: 12 }}>لا توجد حركات سداد حتى الآن.</p>}</Card>
  </div>;
}
