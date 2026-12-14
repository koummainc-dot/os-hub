import React from "react";
import FinanceChart from "./FinanceChart.jsx";

const C = {
  bg: "#F5F4EF",
  surface: "#FFFFFF",
  ink: "#1F2A24",
  muted: "#6B756F",
  line: "#E5E7E3",
  green: "#176B4D",
  greenSoft: "#E8F2EC",
  greenLine: "#BFD9CB",
  red: "#B42318",
  redSoft: "#FFF0EE",
  amber: "#8A5A00",
  amberSoft: "#FFF7E3",
};

const money = (v, currency = "EGP") => {
  if (v === null || v === undefined || v === "") return "—";
  try {
    return new Intl.NumberFormat("ar-EG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(v));
  } catch {
    return Number(v).toLocaleString("ar-EG") + " " + currency;
  }
};

function Button({ children, onClick, secondary = false, danger = false, disabled = false }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        border: "1px solid " + (danger ? "#F3C1BC" : secondary ? C.line : C.green),
        background: danger ? C.redSoft : secondary ? C.surface : C.green,
        color: danger ? C.red : secondary ? C.ink : "#fff",
        borderRadius: 10,
        padding: "9px 13px",
        fontFamily: "inherit",
        fontSize: 12,
        fontWeight: 800,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {children}
    </button>
  );
}

function Card({ children, style = {}, onClick }) {
  return (
    <section
      style={{
        background: C.surface,
        border: "1px solid " + C.line,
        borderRadius: 18,
        padding: 20,
        minWidth: 0,
        boxShadow: "0 5px 18px rgba(24,44,32,.035)",
        ...style,
        ...(onClick ? { cursor: "pointer" } : {}),
      }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") onClick(e); } : undefined}
    >
      {children}
    </section>
  );
}

function Stat({ label, value, note, tone = "default" }) {
  const color = tone === "positive" ? C.green : tone === "negative" ? C.red : C.ink;
  return (
    <Card>
      <div style={{ color: C.muted, fontSize: 11, fontWeight: 700 }}>{label}</div>
      <div style={{ marginTop: 7, color, fontSize: 25, fontWeight: 900, letterSpacing: "-.5px" }}>{value}</div>
      {note && <div style={{ marginTop: 6, color: C.muted, fontSize: 11 }}>{note}</div>}
    </Card>
  );
}

function Pill({ children, tone = "neutral" }) {
  const map = {
    neutral: [C.bg, C.muted],
    positive: [C.greenSoft, C.green],
    warning: [C.amberSoft, C.amber],
    negative: [C.redSoft, C.red],
  };
  const [bg, color] = map[tone] || map.neutral;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", borderRadius: 999, padding: "5px 9px", background: bg, color, fontSize: 10, fontWeight: 800, whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function Progress({ value, max, tone = "green" }) {
  const pct = Math.max(0, Math.min(100, max ? (Number(value) / Number(max)) * 100 : 0));
  return (
    <div style={{ height: 7, background: "#ECEEEA", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ width: pct + "%", height: "100%", background: tone === "red" ? C.red : C.green, borderRadius: 99 }} />
    </div>
  );
}

function Segmented({ items, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 5, padding: 4, background: "#ECEDE9", borderRadius: 11, overflowX: "auto" }}>
      {items.map(([id, label]) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          style={{
            border: 0,
            background: value === id ? C.surface : "transparent",
            color: value === id ? C.ink : C.muted,
            boxShadow: value === id ? "0 1px 4px rgba(0,0,0,.08)" : "none",
            borderRadius: 8,
            padding: "7px 11px",
            fontFamily: "inherit",
            fontSize: 11,
            fontWeight: 800,
            whiteSpace: "nowrap",
            cursor: "pointer",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Table({ columns, rows, empty = "لا توجد بيانات", onRowClick }) {
  return (
    <div style={{ overflowX: "auto", border: "1px solid " + C.line, borderRadius: 14, background: C.surface }}>
      <table className="finance-data-table" style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 650 }}>
        <thead>
          <tr>
            {columns.map(([key, label]) => (
              <th key={key} scope="col" style={{ textAlign: "right", padding: "13px 12px", borderBottom: "1px solid " + C.line, background: "#F7F9F7", color: C.muted, fontSize: 10, fontWeight: 850, whiteSpace: "nowrap" }}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row, i) => (
            <tr key={row.id || i} onClick={() => onRowClick?.(row.raw || row)} style={{ cursor: onRowClick ? "pointer" : "default" }}>
              {columns.map(([key]) => (
                <td key={key} style={{ padding: "13px 12px", borderBottom: i===rows.length-1 ? 0 : "1px solid #EFF1EE", color: C.ink, fontSize: 11, whiteSpace: "nowrap" }}>{row[key]}</td>
              ))}
            </tr>
          )) : (
            <tr><td colSpan={columns.length} style={{ padding: 34, textAlign: "center", color: C.muted, fontSize: 12 }}>{empty}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function PageHead({ eyebrow, title, subtitle, actions }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "flex-start", flexWrap: "wrap", marginBottom: 16 }}>
      <div>
        <div style={{ color: C.green, fontSize: 10, fontWeight: 900, letterSpacing: ".4px", marginBottom: 5 }}>{eyebrow || "الماليات"}</div>
        <h1 style={{ margin: 0, color: C.ink, fontSize: 25, fontWeight: 900, letterSpacing: "-.5px" }}>{title}</h1>
        {subtitle && <p style={{ margin: "6px 0 0", color: C.muted, fontSize: 11, lineHeight: 1.8 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>{actions}</div>}
    </div>
  );
}

function Shell({ page, setPage, children, onAdd, onRefresh, hideBalances, setHideBalances, isDemo }) {
  // OS Hub already owns the global application sidebar and mobile navigation.
  // Finance must not render a second sidebar or a second fixed bottom bar.
  const primary = [
    ["dashboard", "لوحة القيادة", "⌂"],
    ["transactions", "الحركات والمدفوعات", "⇄"],
    ["planning", "التخطيط", "◫"],
    ["wealth", "الثروة", "◈"],
    ["family", "العائلة", "♧"],
    ["settings", "الإعدادات", "⚙"],
  ];
  const current = page === "dashboard" ? "dashboard"
    : ["transactions", "recurring", "inbox"].includes(page) ? "transactions"
    : ["planning", "budgets", "goals", "reports"].includes(page) ? "planning"
    : ["wealth", "assets", "debts", "networth"].includes(page) ? "wealth"
    : ["settings", "accounts", "categories", "currencies", "fx", "context-tags"].includes(page) ? "settings"
    : ["family", "family-cash"].includes(page) ? "family" : page;

  return (
    <div className="finance-v2-root" dir="rtl">
      <style>{`
        .finance-v2-root{width:100%;min-width:0;min-height:100%;background:#F4F6F4;color:#17211D;font-family:inherit}
        .finance-v2-main{width:100%;min-width:0;max-width:1600px;margin:0 auto;padding:24px 28px 48px;box-sizing:border-box}
        .finance-v2-mainhead{display:flex;justify-content:space-between;align-items:center;gap:16px;margin:0 auto 18px;max-width:1320px}
        .finance-v2-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
        .finance-v2-sectionnav{display:flex;align-items:center;gap:6px;max-width:1320px;margin:0 auto 22px;padding:5px;background:#E9EEEA;border:1px solid #E2E9E3;border-radius:14px;overflow-x:auto;scrollbar-width:thin}
        .finance-v2-sectionnav button{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:1 0 auto;min-height:42px;padding:9px 14px;border:1px solid transparent;border-radius:10px;background:transparent;color:#66736B;font:inherit;font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;transition:background .18s ease,color .18s ease,border-color .18s ease,box-shadow .18s ease}
        .finance-v2-sectionnav button:hover{background:rgba(255,255,255,.65);color:#176B4D}
        .finance-v2-sectionnav button.active{background:#fff;border-color:#E1E9E2;color:#176B4D;box-shadow:0 2px 7px rgba(24,44,32,.06)}
        .finance-v2-sectionnav-icon{font-size:15px;line-height:1}
        .finance-v2-content{max-width:1320px;min-width:0;margin:0 auto;animation:financePageIn .2s ease both}
        @keyframes financePageIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
        .finance-v2-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
        .finance-v2-two{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(280px,.75fr);gap:14px}
        .finance-v2-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
        .finance-v2-content .finance-v2-grid>*,.finance-v2-content .finance-v2-two>*,.finance-v2-content .finance-v2-three>*{min-width:0}
        .finance-v2-content button,.finance-v2-content input,.finance-v2-content select{transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}
        .finance-v2-root{background:linear-gradient(180deg,#F2F6F3 0%,#F7F8F6 42%,#F4F6F4 100%)}
        .finance-v2-mainhead{padding-bottom:15px;border-bottom:1px solid #E4EAE5}
        .finance-v2-sectionnav{position:sticky;top:8px;z-index:30;box-shadow:0 5px 18px rgba(24,44,32,.045);backdrop-filter:blur(14px)}
        .finance-v2-content>section,.finance-v2-content>div{min-width:0}
        .finance-v2-content h2{letter-spacing:-.2px}
        .finance-v2-content .finance-v2-grid>section,.finance-v2-content .finance-v2-two>section,.finance-v2-content .finance-v2-three>section{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
        .finance-v2-content .finance-v2-grid>section:hover,.finance-v2-content .finance-v2-two>section:hover,.finance-v2-content .finance-v2-three>section:hover{border-color:#D4E2D8;box-shadow:0 12px 28px rgba(24,44,32,.065)}
        .finance-dashboard-hero{isolation:isolate}
        .finance-dashboard-hero:after{content:"";position:absolute;inset:auto -6% -75% auto;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,rgba(180,229,199,.16),transparent 68%);pointer-events:none}
        .finance-account-strip{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
        .finance-account-tile{display:flex;flex-direction:column;gap:8px;min-width:0;padding:15px;border:1px solid #E3EAE4;border-radius:16px;background:linear-gradient(145deg,#fff,#F9FBF9);box-shadow:0 4px 14px rgba(24,44,32,.035);text-align:right;cursor:pointer}
        .finance-account-tile:hover{transform:translateY(-2px);border-color:#BFD9CB;box-shadow:0 10px 22px rgba(24,44,32,.07)}
        .finance-account-icon{display:grid;place-items:center;width:34px;height:34px;border-radius:11px;background:#EAF3ED;color:#176B4D;font-size:16px}
        .finance-account-name{font-size:11px;font-weight:850;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .finance-account-balance{font-size:17px;font-weight:950;letter-spacing:-.3px;overflow-wrap:anywhere}
        .finance-data-table thead th{position:sticky;top:0;z-index:1}
        .finance-data-table tbody tr{transition:background .15s ease}
        .finance-data-table tbody tr:hover{background:#F0F7F2}
        .finance-wealth-hero{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(220px,.8fr);gap:16px;align-items:center;margin:12px 0;padding:22px;border:1px solid #D9E7DD;border-radius:20px;background:linear-gradient(120deg,#FFFFFF 0%,#EDF5EF 100%)}
        .finance-wealth-primary{padding:17px 19px;border-radius:15px;background:#153F2D;color:#fff}
        .finance-wealth-breakdown{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .finance-wealth-breakdown>div{padding:13px;border:1px solid #E0E9E2;border-radius:13px;background:rgba(255,255,255,.8)}
        .finance-transactions-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
        .finance-transactions-summary>div{position:relative;overflow:hidden;padding:16px 17px;border:1px solid #E3EAE4;border-radius:15px;background:#fff}
        .finance-transactions-summary>div:before{content:"";position:absolute;inset:0 0 0 auto;width:4px;background:#176B4D}
        .finance-transactions-summary>div.expense:before{background:#C46B62}
        .finance-transactions-summary>div.transfer:before{background:#87958C}
        .finance-transactions-summary-label{font-size:10px;color:#6B756F;font-weight:800}
        .finance-transactions-summary-value{font-size:clamp(17px,2vw,22px);font-weight:950;letter-spacing:-.3px;margin-top:7px;overflow-wrap:anywhere}
        .finance-transactions-summary-note{font-size:10px;color:#89938D;margin-top:5px}
        .finance-v2-content button:focus-visible,.finance-v2-content input:focus-visible,.finance-v2-content select:focus-visible{outline:3px solid rgba(23,107,77,.2);outline-offset:2px}
        .finance-page-intro{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:18px 0 12px}
        .finance-page-intro h2{margin:0;font-size:clamp(19px,2.1vw,25px);font-weight:950;letter-spacing:-.5px}
        .finance-page-intro p{margin:6px 0 0;color:#77827B;font-size:11px;line-height:1.8}
        .finance-account-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin-top:14px}
        .finance-account-card{position:relative;overflow:hidden;border:1px solid #E1EAE3;border-radius:17px;background:linear-gradient(145deg,#fff 0%,#F8FBF8 100%);padding:17px;min-width:0;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
        .finance-account-card:hover{transform:translateY(-3px);border-color:#BFD9CB;box-shadow:0 14px 28px rgba(24,44,32,.075)}
        .finance-account-card:after{content:"";position:absolute;inset:auto -32px -42px auto;width:115px;height:115px;border-radius:50%;background:#EAF4ED;opacity:.65;pointer-events:none}
        .finance-budget-grid,.finance-goal-grid,.finance-recurring-grid,.finance-setting-grid,.finance-currency-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;margin-top:14px}
        .finance-budget-card,.finance-goal-card,.finance-recurring-card{border:1px solid #E2EAE4;border-radius:16px;background:#fff;padding:16px;min-width:0;transition:box-shadow .18s ease,border-color .18s ease}
        .finance-budget-card:hover,.finance-goal-card:hover,.finance-recurring-card:hover{border-color:#C8DCCF;box-shadow:0 10px 24px rgba(24,44,32,.06)}
        .finance-setting-card{display:flex;align-items:flex-start;gap:12px;padding:17px;border:1px solid #E1EAE3;border-radius:16px;background:#fff;min-height:118px;text-align:right;cursor:pointer;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}
        .finance-setting-card:hover{transform:translateY(-2px);border-color:#BFD9CB;box-shadow:0 12px 24px rgba(24,44,32,.06)}
        .finance-setting-icon,.finance-currency-code{display:grid;place-items:center;flex:0 0 42px;height:42px;border-radius:13px;background:#EAF3ED;color:#176B4D;font-size:16px;font-weight:950}
        .finance-currency-card{display:flex;align-items:center;gap:12px;border:1px solid #E2EAE4;border-radius:14px;background:#fff;padding:14px}
        .finance-planning-hero{padding:20px;border-radius:18px;background:linear-gradient(120deg,#153F2D,#226448);color:#fff;margin-top:14px}
        @media(max-width:480px){.finance-budget-grid,.finance-goal-grid,.finance-recurring-grid,.finance-setting-grid,.finance-currency-grid{grid-template-columns:1fr}}
        .finance-data-table tbody tr:hover{background:#F8FBF8}
        .finance-data-table tbody tr:last-child td{border-bottom:0}
        @media(max-width:1100px){.finance-v2-main{padding:20px 18px 40px}.finance-v2-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.finance-v2-two{grid-template-columns:1fr}.finance-account-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:760px){.finance-v2-main{padding:16px 12px 30px}.finance-v2-mainhead{align-items:flex-start;flex-direction:column;margin-bottom:14px}.finance-v2-sectionnav{margin-bottom:17px;gap:4px}.finance-v2-sectionnav button{padding:9px 11px;min-height:40px;font-size:11px}.finance-v2-head-actions{width:100%}}
        @media(max-width:600px){.finance-dashboard-hero{grid-template-columns:1fr!important;padding:19px!important}.finance-dashboard-hero>div:nth-child(2){grid-template-columns:repeat(2,minmax(0,1fr))}.finance-transactions-summary{grid-template-columns:1fr}}
        @media(max-width:480px){.finance-v2-mainhead{gap:10px}.finance-v2-head-actions{gap:5px}.finance-v2-grid{gap:8px}.finance-v2-three{grid-template-columns:1fr}.finance-v2-content{min-width:0}.finance-account-strip{grid-template-columns:repeat(2,minmax(0,1fr))}.finance-account-tile{padding:12px}.finance-account-balance{font-size:14px}.finance-wealth-hero{grid-template-columns:1fr;padding:14px}.finance-wealth-breakdown{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(prefers-reduced-motion:reduce){.finance-v2-content,.finance-v2-sectionnav button,.finance-v2-content button{animation:none!important;transition:none!important}}
      `}</style>
      <main className="finance-v2-main">
        <header className="finance-v2-mainhead">
          <div>
            <div style={{fontSize:10,color:C.green,fontWeight:900,letterSpacing:".4px"}}>OS HUB · FINANCE</div>
            <div style={{fontSize:22,fontWeight:950,marginTop:3}}>{primary.find(x=>x[0]===current)?.[1]||"الماليات"}</div>
          </div>
          <div className="finance-v2-head-actions">
            {isDemo&&<Pill tone="warning">وضع تجريبي</Pill>}
            <button type="button" onClick={()=>setHideBalances(!hideBalances)} style={{border:"1px solid "+C.line,background:C.surface,borderRadius:11,padding:"9px 11px",fontFamily:"inherit",fontSize:11,fontWeight:800,color:C.muted,cursor:"pointer"}}>{hideBalances?"إظهار الأرصدة":"إخفاء الأرصدة"}</button>
            <Button secondary onClick={onRefresh}>↻ تحديث</Button>
            <Button onClick={onAdd}>＋ إضافة</Button>
          </div>
        </header>
        <nav className="finance-v2-sectionnav" aria-label="أقسام الماليات">
          {primary.map(([id,label,icon])=>(
            <button key={id} type="button" className={current===id?"active":""} aria-current={current===id?"page":undefined} onClick={()=>setPage(id)}>
              <span className="finance-v2-sectionnav-icon">{icon}</span><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="finance-v2-content" key={page}>{children}</div>
      </main>
    </div>
  );
}

function TransactionSheet({ transaction, categories, accounts, baseCurrency, contextTags = [], contextFamilyMembers = [], onSaveContext, onClose }) {
  const [contextDraft,setContextDraft]=React.useState({context_type:"Family",finance_project_id:"",family_member_id:""});
  const [contextSaving,setContextSaving]=React.useState(false);
  const [contextError,setContextError]=React.useState("");
  React.useEffect(()=>{
    const saved=contextTags.find(x=>x.transaction_id===transaction?.id);
    setContextDraft({context_type:"Family",finance_project_id:"",family_member_id:saved?.context_type==="Family"?saved.family_member_id:""
    });
    setContextError("");
  },[transaction,contextTags]);
  if (!transaction) return null;
  const category = categories.find(c => c.id === transaction.category_id)?.name || "بدون تصنيف";
  const account = accounts.find(a => a.id === transaction.from_account_id)?.name || accounts.find(a => a.id === transaction.to_account_id)?.name || "—";
  const typeLabel = transaction.type === "Income" ? "دخل" : transaction.type === "Transfer" ? "تحويل" : "مصروف";
  const statusLabel = transaction.status === "Posted" ? "تمت المراجعة" : transaction.status || "غير محددة";
  return (
    <div role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position:"fixed", inset:0, zIndex:1000, background:"rgba(20,37,29,.72)", display:"grid", placeItems:"center", padding:16, overflowY:"auto" }}>
      <div role="dialog" aria-modal="true" aria-label="تفاصيل الحركة المالية" style={{ background:C.surface, width:"min(620px,100%)", maxHeight:"calc(100vh - 32px)", overflowY:"auto", borderRadius:18, padding:22, boxSizing:"border-box", boxShadow:"0 18px 60px rgba(0,0,0,.18)" }}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start"}}>
          <div>
            <div style={{color:C.green,fontSize:10,fontWeight:900}}>تفاصيل الحركة</div>
            <h2 style={{margin:"5px 0 0",fontSize:20}}>{transaction.merchant || transaction.name || "حركة مالية"}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="إغلاق" style={{border:0,background:"transparent",fontSize:24,cursor:"pointer",color:C.muted}}>×</button>
        </div>
        <div style={{marginTop:18,padding:16,borderRadius:14,background:C.bg,border:"1px solid "+C.line}}>
          <div style={{fontSize:12,color:C.muted}}>المبلغ</div>
          <div style={{fontSize:30,fontWeight:950,marginTop:5,color:transaction.type==="Income"?C.green:C.ink}}>{money(transaction.amount, transaction.currency || baseCurrency)}</div>
          <div style={{marginTop:8,display:"flex",gap:7,flexWrap:"wrap"}}>
            <Pill tone={transaction.type==="Income"?"positive":"neutral"}>{typeLabel}</Pill>
            <Pill tone={transaction.status==="Posted"?"positive":"warning"}>{statusLabel}</Pill>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10,marginTop:14}}>
          {[
            ["التاريخ", transaction.local_date || "—"],
            ["الحساب", account],
            ["التصنيف", category],
            ["التاجر / المستفيد", transaction.merchant || "—"],
            ["الغرض", transaction.purpose || "—"],
            ["العملة", transaction.currency || baseCurrency],
          ].map(([label,value]) => (
            <div key={label} style={{border:"1px solid "+C.line,borderRadius:12,padding:12}}>
              <div style={{fontSize:10,color:C.muted}}>{label}</div>
              <div style={{fontSize:12,fontWeight:800,marginTop:5,overflowWrap:"anywhere"}}>{value}</div>
            </div>
          ))}
        </div>
        {transaction.notes && <div style={{marginTop:12,border:"1px solid "+C.line,borderRadius:12,padding:13}}><div style={{fontSize:10,color:C.muted}}>ملاحظات</div><div style={{fontSize:12,lineHeight:1.8,marginTop:5,whiteSpace:"pre-wrap"}}>{transaction.notes}</div></div>}
        <div style={{marginTop:14,border:"1px solid "+C.line,borderRadius:13,padding:13}}>
          <h3 style={{margin:"0 0 10px",fontSize:13}}>ربط المصروف بفرد من الأسرة</h3>
          {transaction.type==="Expense"&&transaction.status==="Posted"?<>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:9}}>
              <div style={{fontSize:11,color:C.muted,marginBottom:2}}>الربط يتم من خلال توزيع مصروفات الأسرة الحالي.</div>
              <label style={{display:"grid",gap:5,fontSize:11,color:C.muted}}>فرد الأسرة<select value={contextDraft.family_member_id} onChange={e=>setContextDraft(v=>({...v,family_member_id:e.target.value}))} style={{border:"1px solid "+C.line,borderRadius:9,padding:9,font:"inherit"}}><option value="">اختر فردًا</option>{contextFamilyMembers.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select></label>
            </div>
            {contextError&&<div role="alert" style={{color:C.red,fontSize:11,marginTop:8}}>{contextError}</div>}
            <div style={{display:"flex",justifyContent:"flex-start",marginTop:10}}><Button disabled={contextSaving||!contextDraft.family_member_id} onClick={async()=>{setContextSaving(true);setContextError("");try{await onSaveContext?.(transaction.id,contextDraft);}catch(e){setContextError(e?.message||"تعذّر ربط المصروف بفرد الأسرة.");}finally{setContextSaving(false);}}}>{contextSaving?"جارٍ الحفظ…":"حفظ ربط الأسرة"}</Button></div>
          </>:<div style={{fontSize:11,color:C.muted,lineHeight:1.8}}>ربط الأسرة متاح للمصروفات المنشورة فقط، لأن دفتر الأسرة الحالي يوزّع المصروفات ولا يضيف حركة محاسبية مكررة.</div>}
        </div>
        <div style={{display:"flex",justifyContent:"flex-end",marginTop:16}}><Button secondary onClick={onClose}>إغلاق</Button></div>
      </div>
    </div>
  );
}


function createTransactionDraft(baseCurrency = "EGP", project = null) {
  const requestId = "finance-ui-" + (globalThis.crypto?.randomUUID?.() || (Date.now() + "-" + Math.random().toString(36).slice(2)));
  return {
    type: "Expense",
    purpose: "Regular",
    amount: "",
    currency: project?.currency || baseCurrency,
    local_date: new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" }),
    from_account_id: "",
    to_account_id: "",
    category_id: "",
    goal_id: "",
    merchant: "",
    notes: "",
    context_type: project?.finance_project_id ? "Project" : "",
    finance_project_id: project?.finance_project_id || "",
    finance_project_name: project?.finance_project_name || "",
    context_family_member_id: "",
    client_generated_id: requestId,
    idempotency_key: requestId,
  };
}

function TransactionCreateModal({
  open,
  draft,
  setDraft,
  splitMode,
  setSplitMode,
  splitRows,
  setSplitRows,
  accounts = [],
  categories = [],
  goals = [],
  contextFamilyMembers = [],
  baseCurrency = "EGP",
  saving = false,
  error = "",
  onSave,
  onClose,
}) {
  if (!open) return null;
  const update = (key, value) => setDraft(prev => ({ ...prev, [key]: value }));
  const activeAccounts = accounts.filter(a => a.status !== "Archived");
  return (
    <div role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }} style={{ position:"fixed", inset:0, zIndex:1400, background:"rgba(20,37,29,.72)", display:"grid", placeItems:"center", padding:16, overflowY:"auto" }}>
      <div role="dialog" aria-modal="true" aria-label="إضافة حركة مالية" style={{ background:C.surface, width:"min(720px,100%)", maxHeight:"calc(100vh - 32px)", overflowY:"auto", borderRadius:18, padding:22, boxSizing:"border-box", boxShadow:"0 18px 60px rgba(0,0,0,.18)" }}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
          <div><div style={{color:C.green,fontSize:10,fontWeight:900}}>الماليات · الحركات</div><h2 style={{margin:"5px 0 0",fontSize:20}}>إضافة حركة</h2><div style={{marginTop:5,color:C.muted,fontSize:11}}>تُحفظ مباشرة في نفس دفتر الحركات.</div></div>
          <button type="button" onClick={onClose} aria-label="إغلاق" style={{border:0,background:"transparent",fontSize:24,cursor:"pointer",color:C.muted}}>×</button>
        </div>
        {error && <div role="alert" style={{marginTop:14,background:C.redSoft,color:C.red,border:"1px solid #F3C1BC",borderRadius:10,padding:10,fontSize:11}}>{error}</div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10,marginTop:16}}>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>النوع
            <select value={draft.type} onChange={e=>update("type",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}>
              <option value="Expense">مصروف</option><option value="Income">دخل</option><option value="Transfer">تحويل</option>
            </select>
          </label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>التاريخ
            <input type="date" value={draft.local_date} onChange={e=>update("local_date",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>المبلغ
            <input type="number" min="0" step="0.01" value={draft.amount} onChange={e=>update("amount",e.target.value)} placeholder="0.00" style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>العملة
            <input value={draft.currency || baseCurrency} onChange={e=>update("currency",e.target.value.toUpperCase())} maxLength={3} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>الحساب المصدر
            <select value={draft.from_account_id} onChange={e=>update("from_account_id",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}>
              <option value="">اختر الحساب</option>{activeAccounts.map(a=><option key={a.id} value={a.id}>{a.name} · {a.currency}</option>)}
            </select>
          </label>
          {draft.type==="Transfer" ? <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>الحساب المستلم
            <select value={draft.to_account_id} onChange={e=>update("to_account_id",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}>
              <option value="">اختر الحساب</option>{activeAccounts.filter(a=>a.id!==draft.from_account_id).map(a=><option key={a.id} value={a.id}>{a.name} · {a.currency}</option>)}
            </select>
          </label> : <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>التصنيف
            <select value={draft.category_id} onChange={e=>update("category_id",e.target.value)} disabled={splitMode} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",opacity:splitMode?.55:1}}>
              <option value="">اختر التصنيف</option>{categories.filter(c=>c.kind===draft.type||c.kind==="Both").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>}
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>التاجر / المستفيد
            <input value={draft.merchant} onChange={e=>update("merchant",e.target.value)} placeholder="اختياري" style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}/>
          </label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>الغرض
            <select value={draft.purpose} onChange={e=>update("purpose",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}><option value="Regular">عادي</option><option value="Essential">أساسي</option><option value="Discretionary">اختياري</option></select>
          </label>
        </div>
        {draft.type!=="Transfer" && <div style={{marginTop:12,border:"1px solid "+C.line,borderRadius:12,padding:12}}>
          <label style={{display:"flex",alignItems:"center",gap:8,fontSize:11,fontWeight:800}}><input type="checkbox" checked={splitMode} onChange={e=>setSplitMode(e.target.checked)}/> تقسيم الحركة على أكثر من تصنيف</label>
          {splitMode && <div style={{display:"grid",gap:8,marginTop:10}}>
            {splitRows.map((row,i)=><div key={i} style={{display:"grid",gridTemplateColumns:"1fr 150px auto",gap:8}}>
              <select value={row.category_id} onChange={e=>setSplitRows(rows=>rows.map((r,j)=>j===i?{...r,category_id:e.target.value}:r))} style={{border:"1px solid "+C.line,borderRadius:9,padding:9,font:"inherit"}}><option value="">التصنيف</option>{categories.filter(c=>c.kind===draft.type||c.kind==="Both").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <input type="number" min="0" step="0.01" value={row.amount} onChange={e=>setSplitRows(rows=>rows.map((r,j)=>j===i?{...r,amount:e.target.value}:r))} placeholder="المبلغ" style={{border:"1px solid "+C.line,borderRadius:9,padding:9,font:"inherit"}}/>
              <button type="button" onClick={()=>setSplitRows(rows=>rows.filter((_,j)=>j!==i))} disabled={splitRows.length<=2} style={{border:"1px solid "+C.line,background:C.surface,borderRadius:9,padding:"0 10px",cursor:splitRows.length<=2?"not-allowed":"pointer"}}>×</button>
            </div>)}
            <Button secondary onClick={()=>setSplitRows(rows=>[...rows,{category_id:"",amount:""}])}>＋ تصنيف آخر</Button>
          </div>}
        </div>}
        <div style={{marginTop:12,border:"1px solid "+C.line,borderRadius:12,padding:12}}>
          <div style={{fontSize:11,fontWeight:900,marginBottom:8}}>ربط السياق</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10}}>
            <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>السياق
              <select value={draft.context_type} disabled={!!draft.finance_project_id} onChange={e=>update("context_type",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}><option value="">بدون سياق</option><option value="Family">الأسرة</option><option value="Project" disabled={!draft.finance_project_id || draft.type==="Transfer"}>المشروع الحالي</option></select>
            </label>
            {draft.context_type==="Family" && <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>فرد الأسرة
              <select value={draft.context_family_member_id} onChange={e=>update("context_family_member_id",e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit"}}><option value="">اختر فردًا</option>{contextFamilyMembers.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select>
            </label>}
          </div>
          {draft.context_type==="Project" && draft.finance_project_id && <div role="status" style={{marginTop:8,background:C.greenSoft,borderRadius:9,padding:9,color:C.green,fontSize:11,lineHeight:1.7}}>ستُسجَّل الحركة في دفتر Finance ثم تُربط بملف «{draft.finance_project_name || "المشروع"}». ربط المشاريع متاح للدخل والمصروف فقط.</div>}
        </div>
        <label style={{display:"grid",gap:6,fontSize:11,color:C.muted,marginTop:12}}>ملاحظات<textarea value={draft.notes} onChange={e=>update("notes",e.target.value)} rows={3} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",resize:"vertical"}}/></label>
        <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:16}}><Button secondary onClick={onClose}>إلغاء</Button><Button disabled={saving} onClick={onSave}>{saving?"جارٍ الحفظ…":"حفظ الحركة"}</Button></div>
      </div>
    </div>
  );
}

export default function FinanceRedesign({
  page = "dashboard",
  setPage,
  projectTransactionContext = null,
  onClearProjectTransactionContext = null,
  data,
  actions = {},
  legacyDebt = null,
  legacyAssets = null,
  legacyGoals = null,
  legacyRecurring = null,
  legacyProjects = null,
  legacyFamily = null,
  legacyFamilyCash = null,
  legacyReports = null,
  legacyCurrencies = null,
  isDemo = false,
}) {
  const [hideBalances, setHideBalances] = React.useState(false);
  // FinanceRedesign owns the internal navigation state as a fallback when the host shell
  // does not immediately reflect a nested Finance page change. The external page setter
  // is still called so OS Hub routing remains the source of truth when available.
  const [internalPage, setInternalPage] = React.useState(page);
  React.useEffect(() => { setInternalPage(page); }, [page]);
  const navigate = React.useCallback((id) => {
    setInternalPage(id);
    setPage?.(id);
  }, [setPage]);
  const activePage = internalPage || page || "dashboard";
  const [planningTab, setPlanningTab] = React.useState(activePage === "goals" ? "goals" : activePage === "reports" ? "reports" : "budgets");
  const [wealthTab, setWealthTab] = React.useState(page === "assets" ? "investments" : page === "debts" ? "debts" : "overview");
  React.useEffect(() => { if (page === "assets") setWealthTab("investments"); else if (page === "debts") setWealthTab("debts"); else if (page === "wealth" || page === "networth") setWealthTab("overview"); if (page === "budgets") setPlanningTab("budgets"); else if (page === "goals") setPlanningTab("goals"); else if (page === "reports") setPlanningTab("reports"); }, [page]);
  const [familyTab, setFamilyTab] = React.useState(page === "family-cash" ? "allocations" : "overview");
  const [txTab, setTxTab] = React.useState("all");
  const [txSearch, setTxSearch] = React.useState("");
  const [txAccountFilter, setTxAccountFilter] = React.useState("");
  const [txFromDate, setTxFromDate] = React.useState("");
  const [txToDate, setTxToDate] = React.useState("");
  const [performancePeriod, setPerformancePeriod] = React.useState("month");
  const [contextSearch, setContextSearch] = React.useState("");
  const [contextMemberFilter, setContextMemberFilter] = React.useState("");
  const [accountSearch,setAccountSearch]=React.useState("");
  const [accountTypeFilter,setAccountTypeFilter]=React.useState("all");
  const [categorySearch,setCategorySearch]=React.useState("");
  const [categoryKindFilter,setCategoryKindFilter]=React.useState("all");
  const [budgetSearch,setBudgetSearch]=React.useState("");
  const [budgetRiskFilter,setBudgetRiskFilter]=React.useState("all");
  const [txSubTab, setTxSubTab] = React.useState(page === "recurring" ? "recurring" : "ledger");
  const [showAddChooser, setShowAddChooser] = React.useState(false);
  const [showTransactionForm, setShowTransactionForm] = React.useState(false);
  const [transactionDraft, setTransactionDraft] = React.useState(() => createTransactionDraft("EGP"));
  const [transactionSplitMode, setTransactionSplitMode] = React.useState(false);
  const [transactionSplitRows, setTransactionSplitRows] = React.useState([{category_id:"",amount:""},{category_id:"",amount:""}]);
  const [showBudgetForm, setShowBudgetForm] = React.useState(false);
  const [budgetSaveError, setBudgetSaveError] = React.useState("");
  const [autoOpenAddType, setAutoOpenAddType] = React.useState("");
  const [budgetPeriod, setBudgetPeriod] = React.useState(new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"}).slice(0,7));
  const [budgetDraft, setBudgetDraft] = React.useState({category_id:"",budget_amount:"",notes:""});
  const [selectedTransaction, setSelectedTransaction] = React.useState(null);
  React.useEffect(()=>{
    if(activePage==="debts")setWealthTab("debts");
    else if(activePage==="assets")setWealthTab("investments");
    else if(activePage==="reports"||activePage==="networth")setPlanningTab("reports");
    else if(activePage==="wealth")setPlanningTab("wealth");
    else if(activePage==="goals")setPlanningTab("goals");
    else if(activePage==="budgets")setPlanningTab("budgets");
    else if(activePage==="planning")setPlanningTab("budgets");
    else if(activePage==="recurring")setTxSubTab("recurring");
    else if(activePage==="transactions")setTxSubTab("ledger");
  },[page]);

  const {
    accounts = [], transactions = [], categories = [], balances = [], summary = null,
    netWorth = null, budgets = [], budgetInsights = null, goals = [],
    reconciliations = [], baseCurrency = "EGP", recurring = [], projects = [],
    family = [], assets = [], debts = [], reports = null, contextTags = [], netWorthSnapshots = [], recurringItems = [], contextFamilyMembers = [],
  } = data || {};

  React.useEffect(() => {
    const projectId = projectTransactionContext?.financeProjectId;
    if (!projectId) return;
    setTransactionDraft(createTransactionDraft(projectTransactionContext.currency || baseCurrency, {
      finance_project_id: projectId,
      finance_project_name: projectTransactionContext.financeProjectName || "المشروع",
    }));
    setTransactionSplitMode(false);
    setTransactionSplitRows([{category_id:"",amount:""},{category_id:"",amount:""}]);
    setShowAddChooser(false);
    setShowTransactionForm(true);
    onClearProjectTransactionContext?.();
  }, [projectTransactionContext?.financeProjectId, baseCurrency, onClearProjectTransactionContext]);

  const displayMoney = (v, c = baseCurrency) => hideBalances ? "••••••" : money(v, c);
  const posted = transactions.filter(t => t.status === "Posted");
  const income = Number(summary?.income ?? posted.filter(t => t.pnl_effect === "Income").reduce((s,t)=>s+Number(t.base_amount||t.amount||0),0));
  const expense = Number(summary?.expense ?? posted.filter(t => t.pnl_effect === "Expense").reduce((s,t)=>s+Number(t.base_amount||t.amount||0),0));
  const net = income - expense;
  const netValue = Number(netWorth?.net_worth ?? netWorth?.netWorth ?? 0);
  const month = new Date().toLocaleDateString("ar-EG",{month:"long"});
  const balanceTotal = balances.reduce((s,b)=>s+Number(b.base_value||0),0);

  function dashboard() {
    const budgetRows = (budgetInsights?.categories?.length ? budgetInsights.categories.filter(b=>b.budget_id||Number(b.spent||0)>0) : budgets.filter(b=>b.category_id)).slice(0,4);
    const todayKey = new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
    const monthKey = todayKey.slice(0,7);
    const monthKeys = Array.from({length:12},(_,i)=>{const d=new Date(Date.UTC(Number(monthKey.slice(0,4)),Number(monthKey.slice(5,7))-1-(11-i),1));return d.toISOString().slice(0,7);});
    const monthlyFlows = monthKeys.map(key=>{
      const rows=posted.filter(t=>(t.local_date||"").slice(0,7)===key);
      return {key,income:rows.filter(t=>t.type==="Income").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0),expense:rows.filter(t=>t.type==="Expense").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0),count:rows.length};
    });
    const expenseByCategory = posted.filter(t=>t.type==="Expense").reduce((groups,t)=>{
      const category=categories.find(c=>c.id===t.category_id);
      const label=category?.name||"بدون تصنيف";
      groups[label]=(groups[label]||0)+Number(t.base_amount||t.amount||0);
      return groups;
    },{});
    const expenseBreakdown=Object.entries(expenseByCategory).map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value).slice(0,6);
    const snapshotRows=[...netWorthSnapshots].sort((a,b)=>new Date(a.snapshot_at)-new Date(b.snapshot_at)).slice(-12);
    const snapshotValues=snapshotRows.map(x=>Number(x.value_base)).filter(Number.isFinite);
    const snapshotMin=snapshotValues.length?Math.min(...snapshotValues):0,snapshotMax=snapshotValues.length?Math.max(...snapshotValues):0,snapshotRange=Math.max(1,snapshotMax-snapshotMin);
    const periodStart=()=>{const now=new Date(todayKey+"T12:00:00");if(performancePeriod==="day")return todayKey;if(performancePeriod==="week"){const d=new Date(now);d.setDate(d.getDate()-6);return d.toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});}if(performancePeriod==="year")return todayKey.slice(0,4)+"-01-01";return todayKey.slice(0,7)+"-01";};
    const from=periodStart(),periodRows=posted.filter(t=>(t.local_date||"")>=from&&(t.local_date||"")<=todayKey);
    const periodIncome=periodRows.filter(t=>t.type==="Income").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0),periodExpense=periodRows.filter(t=>t.type==="Expense").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0);
    const upcoming=[...recurringItems].filter(r=>r.active!==false&&r.next_payment_date>=todayKey).sort((a,b)=>String(a.next_payment_date).localeCompare(String(b.next_payment_date))).slice(0,5);
    return <>
      <PageHead eyebrow="الماليات · نظرة عامة" title="لوحة القيادة" subtitle="مؤشرات حقيقية من دفتر الحركات والأرصدة المحفوظة، دون بيانات افتراضية." actions={<Button onClick={()=>setShowAddChooser(true)}>＋ إضافة</Button>} />
      <section className="finance-dashboard-hero" style={{display:"grid",gridTemplateColumns:"minmax(0,1.35fr) minmax(220px,.65fr)",gap:18,alignItems:"center",padding:"24px 26px",borderRadius:22,background:"linear-gradient(125deg,#123D2B 0%,#176B4D 58%,#238A66 100%)",color:"#fff",position:"relative",overflow:"hidden",boxShadow:"0 16px 36px rgba(23,107,77,.16)"}}>
        <div style={{position:"relative",zIndex:1}}>
          <div style={{fontSize:11,fontWeight:850,color:"rgba(255,255,255,.76)"}}>ملخص وضعك المالي · صافي الثروة</div>
          <div style={{fontSize:"clamp(30px,4vw,42px)",fontWeight:950,letterSpacing:"-.8px",marginTop:9,lineHeight:1.25}}>{netWorth?.net_worth==null?"غير متاح":displayMoney(netValue)}</div>
          <div style={{fontSize:11,color:"rgba(255,255,255,.72)",marginTop:8}}>القيمة المحسوبة من الأصول والالتزامات المسجلة في دفتر الماليات.</div>
          <button type="button" onClick={()=>navigate("wealth")} style={{marginTop:17,border:"1px solid rgba(255,255,255,.34)",background:"rgba(255,255,255,.12)",color:"#fff",borderRadius:11,padding:"9px 13px",fontFamily:"inherit",fontSize:11,fontWeight:850,cursor:"pointer"}}>تفاصيل الثروة <span aria-hidden="true">←</span></button>
        </div>
        <div style={{position:"relative",zIndex:1,display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:9}}>
          {[["الأصول",netWorth?.assets_total==null?"غير متاح":displayMoney(netWorth.assets_total)],["الالتزامات",netWorth?.payables_total==null?"غير متاح":displayMoney(netWorth.payables_total)],["السيولة",displayMoney(balanceTotal)],["الحسابات",String(accounts.length)]].map(([label,value])=><div key={label} style={{padding:12,borderRadius:13,background:"rgba(255,255,255,.11)",border:"1px solid rgba(255,255,255,.12)",backdropFilter:"blur(8px)"}}><div style={{fontSize:10,color:"rgba(255,255,255,.72)"}}>{label}</div><div style={{fontSize:15,fontWeight:900,marginTop:5,overflowWrap:"anywhere"}}>{value}</div></div>)}
        </div>
        <div aria-hidden="true" style={{position:"absolute",width:230,height:230,borderRadius:"50%",border:"1px solid rgba(255,255,255,.09)",left:-80,top:-130}}/>
      </section>
      <div className="finance-v2-grid" style={{marginTop:14}}>
        <Stat label={"الدخل · "+month} value={displayMoney(income)} note="من الحركات المنشورة" tone="positive" />
        <Stat label={"المصروف · "+month} value={displayMoney(expense)} note="بدون التحويلات" tone="negative" />
        <Stat label="صافي التدفق · هذا الشهر" value={displayMoney(net)} note="الدخل ناقص المصروف المسجل" tone={net>=0?"positive":"negative"} />
      </div>
      <section style={{marginTop:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:10,flexWrap:"wrap"}}>
          <div><h2 style={{margin:0,fontSize:15}}>حساباتك</h2><div style={{color:C.muted,fontSize:10,marginTop:4}}>الأرصدة المحفوظة لكل حساب · {accounts.length} حساب</div></div>
          <Button secondary onClick={()=>navigate("accounts")}>كل الحسابات ←</Button>
        </div>
        {accounts.length?<div className="finance-account-strip">{accounts.slice(0,4).map((account,i)=><button type="button" key={account.id||i} className="finance-account-tile" onClick={()=>actions.onOpenAccount?actions.onOpenAccount(account):navigate("accounts")}>
          <span className="finance-account-icon">{account.account_type==="Cash"?"◉":account.account_type==="Credit Card"?"▣":account.account_type==="Investment"?"◈":"▤"}</span>
          <span className="finance-account-name">{account.name||"حساب مالي"}</span>
          <strong className="finance-account-balance">{displayMoney(account.balance??0,account.currency||baseCurrency)}</strong>
          <span style={{fontSize:10,color:C.muted}}>{account.account_type||"حساب"}</span>
        </button>)}</div>:<Card style={{padding:18,color:C.muted,fontSize:12}}>لا توجد حسابات محمّلة لعرضها حتى الآن.</Card>}
      </section>
      <div className="finance-v2-two" style={{marginTop:14}}>
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",marginBottom:14}}>
            <div><h2 style={{margin:0,fontSize:15}}>صافي الثروة · سجل اللقطات</h2><div style={{color:C.muted,fontSize:10,marginTop:4}}>اللقطات المحفوظة فقط؛ لا يتم توليد تاريخ تقديري</div></div>
            <Button secondary onClick={()=>navigate("wealth")}>فتح الثروة ←</Button>
          </div>
          {snapshotRows.length?<div style={{height:170,display:"flex",alignItems:"flex-end",gap:7,padding:"12px 4px",borderBottom:"1px solid "+C.line}}>
            {snapshotRows.map((point,i)=>{const value=Number(point.value_base),height=12+((value-snapshotMin)/snapshotRange)*78;return <div key={point.id||point.snapshot_at} title={new Date(point.snapshot_at).toLocaleDateString("ar-EG")+": "+displayMoney(value,point.base_currency||baseCurrency)} style={{flex:1,minWidth:5,height:height+"%",background:i===snapshotRows.length-1?C.green:"#D7E5DC",borderRadius:"6px 6px 0 0"}}/>;})}
          </div>:<div style={{padding:24,textAlign:"center",color:C.muted,fontSize:12}}>لا توجد لقطات محفوظة بعد. احفظ أول لقطة من صفحة صافي الثروة لبدء الرسم البياني.</div>}
          <div style={{display:"flex",justifyContent:"space-between",marginTop:10,fontSize:10,color:C.muted,flexWrap:"wrap",gap:8}}><span>الأصول {netWorth?.assets_total==null?"غير متاح":displayMoney(netWorth.assets_total)}</span><span>الديون {netWorth?.payables_total==null?"غير متاح":displayMoney(netWorth.payables_total)}</span><span>السيولة {displayMoney(balanceTotal)}</span></div>
        </Card>
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div><h2 style={{margin:0,fontSize:15}}>أخطر الميزانيات</h2><div style={{color:C.muted,fontSize:10,marginTop:4}}>حسب الإنفاق الفعلي مقارنة بالمحدد</div></div>
            <Button secondary onClick={()=>setPage("budgets")}>التخطيط ←</Button>
          </div>
          {budgetRows.length ? budgetRows.map((b,i)=>{
            const planned=Number(b.budget_amount||b.planned||0),spent=Number(b.spent||b.actual||0),over=planned>0&&spent>planned,ratio=planned>0?spent/planned:0;
            return <div key={b.id||i} style={{padding:"10px 0",borderTop:i?"1px solid "+C.line:"0"}}>
              <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:11,fontWeight:800}}><span>{b.category_name||b.category?.name||"فئة"}</span><span>{displayMoney(spent)} / {displayMoney(planned)}</span></div>
              {planned>0?<div style={{marginTop:7}}><Progress value={spent} max={planned} tone={over?"red":"green"}/></div>:<div style={{fontSize:10,color:C.muted,marginTop:6}}>لم يتم تحديد حد لهذه الميزانية</div>}
              <div style={{marginTop:5}}><Pill tone={over?"negative":ratio>=.8?"warning":planned>0?"positive":"neutral"}>{over?"تجاوز ✕":ratio>=.8?"قريب من الحد ▲":planned>0?"ضمن الحد ●":"بلا حد محدد"}</Pill></div>
            </div>
          }) : <div style={{padding:20,color:C.muted,fontSize:12}}>لا توجد ميزانيات فعلية للفترة الحالية.</div>}
        </Card>
      </div>
      <div className="finance-v2-two" style={{marginTop:12}}>
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center",marginBottom:12,flexWrap:"wrap"}}>
            <h2 style={{margin:0,fontSize:15}}>أداء الفترة</h2>
            <Segmented items={[["day","يوم"],["week","7 أيام"],["month","شهر"],["year","سنة"]]} value={performancePeriod} onChange={setPerformancePeriod}/>
          </div>
          <div className="finance-v2-grid" style={{gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}>
            <Stat label="الدخل المسجل" value={displayMoney(periodIncome)} note={"من "+periodRows.length+" حركة منشورة"} tone="positive"/>
            <Stat label="المصروف المسجل" value={displayMoney(periodExpense)} note={"صافي التدفق "+displayMoney(periodIncome-periodExpense)} tone="negative"/>
          </div>
          <div style={{marginTop:14}}>
            <FinanceChart
              title="التدفق النقدي · آخر 12 شهرًا"
              variant="trend"
              rows={monthlyFlows.filter(point=>point.count>0).map(point=>({key:point.key,label:new Date(point.key+"-15T12:00:00").toLocaleDateString("ar-EG",{month:"short"}),income:point.income,expense:point.expense}))}
              valueLabel={value=>displayMoney(value)}
              empty="لا توجد حركات منشورة ضمن البيانات المحمّلة لعرض الرسم."
            />
            <div style={{fontSize:9,color:C.muted,marginTop:7}}>المصدر: الحركات المنشورة المحمّلة في دفتر الماليات فقط.</div>
          </div>
        </Card>
        <Card>
          <h2 style={{margin:"0 0 12px",fontSize:15}}>المدفوعات القادمة</h2>
          {upcoming.length?upcoming.map(r=><div key={r.id} style={{display:"flex",justifyContent:"space-between",gap:10,padding:"11px 0",borderTop:"1px solid "+C.line,fontSize:11}}><div><b>{r.name||"دفعة متكررة"}</b><div style={{color:C.muted,marginTop:3}}>{r.next_payment_date} · {r.frequency||"—"}</div></div><b style={{color:r.type==="Income"?C.green:C.ink,whiteSpace:"nowrap"}}>{r.type==="Income"?"+":"−"}{displayMoney(r.amount,r.currency||baseCurrency)}</b></div>):<div style={{padding:24,textAlign:"center",color:C.muted,fontSize:12}}>لا توجد مدفوعات أو إيرادات متكررة قادمة مسجلة.</div>}
          <div style={{display:"flex",justifyContent:"flex-end",marginTop:10}}><Button secondary onClick={()=>setPage("recurring")}>فتح المتكرر ←</Button></div>
        </Card>
      </div>
      <div className="finance-v2-two" style={{marginTop:12}}>
        <FinanceChart title="توزيع المصروفات حسب التصنيف" variant="donut" rows={expenseBreakdown} valueLabel={value=>displayMoney(value)} empty="لا توجد مصروفات منشورة كافية لعرض التوزيع." note="من الحركات المنشورة"/>
        <FinanceChart title="مكونات السيولة والثروة" rows={[{label:"السيولة",value:balanceTotal},{label:"الأصول",value:Number(netWorth?.assets_total||0)},{label:"الالتزامات",value:Number(netWorth?.payables_total||0),color:"#C46B62"}].filter(row=>row.value>0)} valueLabel={value=>displayMoney(value)} empty="لا توجد قيم مالية متاحة للمقارنة."/>
      </div>
      <Card style={{marginTop:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><div><h2 style={{margin:0,fontSize:15}}>آخر الحركات</h2><div style={{color:C.muted,fontSize:10,marginTop:4}}>نفس مصدر الحقيقة الذي يظهر في دفتر الحركات</div></div><Button secondary onClick={()=>setPage("transactions")}>فتح الحركات ←</Button></div>
        <Table columns={[["date","التاريخ"],["name","الحركة"],["category","التصنيف"],["account","الحساب"],["amount","المبلغ"],["status","الحالة"]]} rows={posted.slice(0,7).map(t=>({id:t.id,raw:t,date:t.local_date,name:t.merchant||t.name||"حركة",category:categories.find(c=>c.id===t.category_id)?.name||"—",account:accounts.find(a=>a.id===t.from_account_id)?.name||accounts.find(a=>a.id===t.to_account_id)?.name||"—",amount:displayMoney(t.amount,t.currency),status:<Pill tone={t.status==="Posted"?"positive":"warning"}>{t.status==="Posted"?"تمت المراجعة":"تحتاج مراجعة"}</Pill>}))} onRowClick={setSelectedTransaction}/>
      </Card>
    </>;
  }
  
function transactionsPage() {
    const rows = transactions.filter(t=>
      (txTab==="all" || (txTab==="expense"&&t.type==="Expense") || (txTab==="income"&&t.type==="Income") || (txTab==="review"&&t.status!=="Posted")) &&
      (!txAccountFilter||t.from_account_id===txAccountFilter||t.to_account_id===txAccountFilter) &&
      (!txFromDate||(t.local_date||"")>=txFromDate) && (!txToDate||(t.local_date||"")<=txToDate) &&
      (!txSearch||[t.name,t.merchant,t.notes].filter(Boolean).join(" ").toLowerCase().includes(txSearch.trim().toLowerCase()))
    );
    const counts=[{label:"مصروف",value:rows.filter(t=>t.type==="Expense").length},{label:"دخل",value:rows.filter(t=>t.type==="Income").length},{label:"تحويل",value:rows.filter(t=>t.type==="Transfer").length}].filter(x=>x.value>0);
    const totalByType = type => rows.filter(t=>t.type===type).reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0);
    const incomeTotal=totalByType("Income"), expenseTotal=totalByType("Expense"), transferTotal=totalByType("Transfer");
    return <>
      <PageHead eyebrow="الماليات · الحركات" title="الحركات والمدفوعات" subtitle="سجل واحد واضح للدخل والمصروفات والتحويلات والمدفوعات المتكررة." actions={<Button onClick={()=>{setTransactionDraft(createTransactionDraft(baseCurrency));setTransactionSplitMode(false);setTransactionSplitRows([{category_id:"",amount:""},{category_id:"",amount:""}]);setShowTransactionForm(true);}}>＋ إضافة حركة</Button>} />
      <Segmented items={[["ledger","الحركات"],["recurring","المتكرر والاشتراكات"]]} value={txSubTab} onChange={setTxSubTab}/>
      {txSubTab === "recurring" ? (legacyRecurring ? React.cloneElement(legacyRecurring,{openCreate:autoOpenAddType==="recurring",onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("recurring")}) : <Card style={{marginTop:12}}>قسم المتكرر غير متصل حاليًا.</Card>) : <>
        <section className="finance-transactions-summary" aria-label="ملخص الحركات حسب النوع">
          <div><div className="finance-transactions-summary-label">إجمالي الدخل</div><div className="finance-transactions-summary-value" style={{color:C.green}}>{displayMoney(incomeTotal)}</div><div className="finance-transactions-summary-note">{rows.filter(t=>t.type==="Income").length} حركة دخل في النتائج الحالية</div></div>
          <div className="expense"><div className="finance-transactions-summary-label">إجمالي المصروفات</div><div className="finance-transactions-summary-value" style={{color:C.red}}>{displayMoney(expenseTotal)}</div><div className="finance-transactions-summary-note">{rows.filter(t=>t.type==="Expense").length} حركة مصروف في النتائج الحالية</div></div>
          <div className="transfer"><div className="finance-transactions-summary-label">إجمالي التحويلات</div><div className="finance-transactions-summary-value">{displayMoney(transferTotal)}</div><div className="finance-transactions-summary-note">{rows.filter(t=>t.type==="Transfer").length} تحويل في النتائج الحالية</div></div>
        </section>
        <Card style={{marginTop:14}}>
          <div style={{display:"flex",gap:8,alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",marginBottom:14}}>
            <Segmented items={[["all","الكل"],["expense","مصروف"],["income","دخل"],["review","تحتاج مراجعة"]]} value={txTab} onChange={setTxTab}/>
            <Pill>{rows.length} حركة</Pill>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:8,marginBottom:12}}>
            <input value={txSearch} onChange={e=>setTxSearch(e.target.value)} placeholder="ابحث في الحركة أو المستفيد" style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit",minWidth:0}}/>
            <select value={txAccountFilter} onChange={e=>setTxAccountFilter(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit"}}><option value="">كل الحسابات</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select>
            <input aria-label="من تاريخ" type="date" value={txFromDate} onChange={e=>setTxFromDate(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit"}}/>
            <input aria-label="إلى تاريخ" type="date" value={txToDate} onChange={e=>setTxToDate(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit"}}/>
            <Button secondary onClick={()=>{setTxSearch("");setTxAccountFilter("");setTxFromDate("");setTxToDate("");setTxTab("all");}}>مسح الفلاتر</Button>
          </div>
          <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14,flexWrap:"wrap"}}>
            {counts.map(x=><div key={x.label} style={{flex:1,minWidth:90,background:C.bg,borderRadius:10,padding:10}}><div style={{fontSize:10,color:C.muted}}>{x.label}</div><b style={{fontSize:18}}>{x.value}</b></div>)}
          </div>
          <Table columns={[["date","التاريخ"],["name","الحركة"],["category","التصنيف"],["account","الحساب"],["amount","المبلغ"],["status","الحالة"]]} rows={rows.map(t=>({id:t.id,raw:t,date:t.local_date,name:t.merchant||t.name||"حركة",category:categories.find(c=>c.id===t.category_id)?.name||"—",account:accounts.find(a=>a.id===t.from_account_id)?.name||accounts.find(a=>a.id===t.to_account_id)?.name||"—",amount:<b style={{color:t.type==="Income"?C.green:t.type==="Expense"?C.ink:C.muted}}>{displayMoney(t.amount,t.currency)}</b>,status:<Pill tone={t.status==="Posted"?"positive":"warning"}>{t.status==="Posted"?"تمت المراجعة":"تحتاج مراجعة"}</Pill>}))} onRowClick={setSelectedTransaction}/>
          <div style={{display:"flex",justifyContent:"flex-end",gap:16,paddingTop:12,fontSize:11,fontWeight:800}}><span>مصروف {displayMoney(rows.filter(t=>t.type==="Expense").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0))}</span><span>دخل {displayMoney(rows.filter(t=>t.type==="Income").reduce((sum,t)=>sum+Number(t.base_amount||t.amount||0),0))}</span></div>
        </Card>
      </>}
    </>;
  }

  function settingsPage() {
    const settingsItems = [
      ["الحسابات والأصول","إضافة وتعديل الحسابات والأصول والرصيد الافتتاحي","accounts","▣"],
      ["التصنيفات","إدارة التصنيفات وقواعد الربط المحاسبي","categories","◉"],
      ["العملات وأسعار الصرف","العملة الأساسية والأسعار التلقائية","fx","↔"],
      ["وسوم السياق","ربط الحركات بأفراد الأسرة ومتابعة إنفاقهم","context-tags","⌘"],
    ];
    return <>
      <PageHead eyebrow="الماليات · الإعدادات" title="الإعدادات المالية" subtitle="إدارة قواعد الحسابات والتصنيفات والعملات والسياق المالي من مساحات مستقلة." />
      <div className="finance-page-intro"><div><h2>إدارة بيئة الماليات</h2><p>اختر مجموعة الإعدادات التي تريد ضبطها. التغييرات هنا تؤثر على طريقة تنظيم الدفتر.</p></div><Pill tone="positive">إعدادات مساحة العمل</Pill></div>
      <div className="finance-setting-grid">
        {settingsItems.map(([title,desc,target,icon])=><button key={target} type="button" className="finance-setting-card" onClick={()=>navigate(target)}>
          <span className="finance-setting-icon">{icon}</span>
          <span style={{display:"grid",gap:6,minWidth:0,flex:1}}><b style={{fontSize:14,color:C.ink}}>{title}</b><span style={{color:C.muted,fontSize:11,lineHeight:1.8}}>{desc}</span><span style={{color:C.green,fontSize:11,fontWeight:900,marginTop:4}}>فتح الإعدادات ←</span></span>
        </button>)}
      </div>
      <Card style={{marginTop:16}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,marginBottom:8}}><h2 style={{margin:0,fontSize:15}}>صلاحيات الوصول</h2><Pill tone="warning">حسب إعدادات المساحة</Pill></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:10}}>
          {[["مالك المساحة","إدارة كاملة للدفتر والإعدادات"],["أفراد الأسرة","وصول منفصل وفق صلاحيات الفرد"],["المحاسبون","صلاحيات محددة على الدفتر والإجراءات"]].map(([name,desc])=><div key={name} style={{padding:13,borderRadius:12,background:"#F7F9F7",border:"1px solid "+C.line}}><b style={{fontSize:12}}>{name}</b><p style={{fontSize:10,color:C.muted,lineHeight:1.7,margin:"6px 0 0"}}>{desc}</p></div>)}
        </div>
      </Card>
    </>;
  }

  function categoriesPage() {
    const filteredCategories=categories.filter(c=>(categoryKindFilter==="all"||c.kind===categoryKindFilter)&&(!categorySearch||c.name.toLowerCase().includes(categorySearch.trim().toLowerCase())));
    const chartRows=[{label:"مصروف",value:categories.filter(c=>c.kind==="Expense").length},{label:"دخل",value:categories.filter(c=>c.kind==="Income").length},{label:"مشترك",value:categories.filter(c=>c.kind==="Both").length}].filter(x=>x.value>0);
    return <>
      <PageHead eyebrow="الماليات · الإعدادات" title="التصنيفات" subtitle="نظّم مصادر الدخل وبنود المصروفات والتصنيفات المشتركة." actions={<Button onClick={actions.onAddCategory}>＋ تصنيف</Button>} />
      <div className="finance-v2-grid" style={{marginTop:14}}><Stat label="كل التصنيفات" value={String(categories.length)}/><Stat label="مصروفات" value={String(categories.filter(c=>c.kind==="Expense").length)}/><Stat label="دخل" value={String(categories.filter(c=>c.kind==="Income").length)}/><Stat label="مشتركة" value={String(categories.filter(c=>c.kind==="Both").length)}/></div>
      <FinanceChart title="توزيع التصنيفات حسب النوع" rows={chartRows} empty="لا توجد تصنيفات لعرض الرسم بعد."/>
      <div className="finance-page-intro"><div><h2>دليل التصنيفات</h2><p>ابحث وراجع النوع والتصنيف الرئيسي وحالة كل بند.</p></div><Pill>{filteredCategories.length} تصنيف</Pill></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:8,marginBottom:12}}>
        <input value={categorySearch} onChange={e=>setCategorySearch(e.target.value)} placeholder="ابحث باسم التصنيف" style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit",minWidth:0}}/>
        <select value={categoryKindFilter} onChange={e=>setCategoryKindFilter(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit"}}><option value="all">كل الأنواع</option><option value="Expense">مصروف</option><option value="Income">دخل</option><option value="Both">مشترك</option></select>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,250px),1fr))",gap:10}}>{filteredCategories.map(c=><article key={c.id} style={{border:"1px solid "+C.line,borderRadius:14,padding:14,background:"#fff",display:"grid",gap:11}}>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><b style={{fontSize:13}}>{c.name}</b><Pill tone={c.archived?"neutral":"positive"}>{c.archived?"مؤرشف":"نشط"}</Pill></div>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}><Pill tone={c.kind==="Expense"?"negative":c.kind==="Income"?"positive":"neutral"}>{c.kind==="Expense"?"مصروف":c.kind==="Income"?"دخل":"مشترك"}</Pill><span style={{fontSize:10,color:C.muted,alignSelf:"center"}}>{c.parent_id?(categories.find(p=>p.id===c.parent_id)?.name||"تصنيف رئيسي غير متاح"):"تصنيف رئيسي"}</span></div>
        <div style={{display:"flex",gap:7,paddingTop:9,borderTop:"1px solid "+C.line}}><Button secondary onClick={()=>actions.onEditCategory?.(c)}>تعديل</Button><Button secondary onClick={()=>actions.onToggleCategory?.(c)}>{c.archived?"إعادة تفعيل":"أرشفة"}</Button></div>
      </article>)}</div>
    </>;
  }

  function currenciesPage() {
    const currencyRows=data?.currencies||[];
    return <>
      <PageHead eyebrow="الماليات · الإعدادات" title="العملات وأسعار الصرف" subtitle="العملة الأساسية وأسعار التحويل المستخدمة عند تجميع الأرصدة والتقارير." />
      <section className="finance-wealth-hero" style={{marginTop:14}}>
        <div><div style={{fontSize:10,color:C.muted,fontWeight:800}}>العملة الأساسية للتقارير</div><div style={{fontSize:34,fontWeight:950,marginTop:7}}>{baseCurrency}</div><p style={{fontSize:11,color:C.muted,margin:"6px 0 0"}}>تُستخدم في تجميع الملخصات متعددة العملات.</p></div>
        <div className="finance-wealth-breakdown"><div><div style={{fontSize:10,color:C.muted}}>العملات المتاحة</div><b style={{fontSize:19}}>{currencyRows.length}</b></div><div><div style={{fontSize:10,color:C.muted}}>تحديث الأسعار</div><b style={{fontSize:13}}>حسب المصدر المتاح</b></div></div>
      </section>
      <div className="finance-page-intro"><div><h2>دليل العملات</h2><p>الأسعار المعروضة كما وردت من مصدر البيانات الحالي.</p></div><Pill>{currencyRows.length} عملة</Pill></div>
      <div className="finance-currency-grid">{currencyRows.map((c,i)=><article className="finance-currency-card" key={c.currency||i}><span className="finance-currency-code">{c.currency||"—"}</span><span style={{display:"grid",gap:5,minWidth:0,flex:1}}><b style={{fontSize:12}}>{c.display_name||c.name||"عملة"}</b><span style={{fontSize:10,color:C.muted}}>سعر الصرف: {c.rate==null?"غير متاح":String(c.rate)}</span></span><Pill tone="positive">متاحة</Pill></article>)}</div>
    </>;
  }

  function recurringPage() {
    const recurring=data?.recurring||[];
    const active=recurring.filter(r=>r.active!==false);
    const stopped=recurring.length-active.length;
    return <>
      <PageHead eyebrow="الماليات · الحركات" title="المتكرر والاشتراكات" subtitle="مركز متابعة الالتزامات والإيرادات الدورية ومواعيدها القادمة." actions={<Button onClick={()=>setShowAddChooser(true)}>＋ إضافة</Button>} />
      <div className="finance-v2-grid" style={{marginTop:14}}>
        <Stat label="كل القواعد" value={String(recurring.length)} note="قواعد محمّلة"/>
        <Stat label="نشطة" value={String(active.length)} note="قواعد مفعّلة" tone="positive"/>
        <Stat label="متوقفة" value={String(stopped)} note="لا تنشئ حركات جديدة"/>
      </div>
      <div className="finance-page-intro" style={{marginTop:20}}><div><h2>جدول الدفعات المتكررة</h2><p>راجع المبلغ والدورية والاستحقاق القادم وحالة كل قاعدة.</p></div><Pill>{recurring.length} عنصر</Pill></div>
      {recurring.length?<div className="finance-recurring-grid">{recurring.map((r,i)=><article key={r.id||i} className="finance-recurring-card">
        <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"flex-start"}}><div style={{minWidth:0}}><b style={{fontSize:13}}>{r.name||r.merchant||"متكرر"}</b><div style={{fontSize:10,color:C.muted,marginTop:4}}>{r.subscription?"اشتراك":"دفعة دورية"} · {r.frequency||r.cadence||"دورية غير محددة"}</div></div><Pill tone={r.active===false?"neutral":"positive"}>{r.active===false?"متوقف":"نشط"}</Pill></div>
        <div style={{fontSize:22,fontWeight:950,marginTop:17,letterSpacing:"-.4px"}}>{displayMoney(r.amount||0,r.currency)}</div>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,borderTop:"1px solid "+C.line,marginTop:13,paddingTop:11,fontSize:10,color:C.muted}}><span>الاستحقاق القادم</span><b style={{color:C.ink}}>{r.next_date||r.next_run_at||"غير محدد"}</b></div>
      </article>)}</div>:<Card style={{marginTop:14,textAlign:"center",padding:30}}><div style={{fontSize:28}}>◷</div><b>لا توجد قواعد متكررة</b><p style={{fontSize:11,color:C.muted}}>أضف اشتراكًا أو دفعة دورية لتظهر هنا.</p><Button onClick={()=>setShowAddChooser(true)}>＋ إضافة قاعدة</Button></Card>}
    </>;
  }

  function contextTagsPage() {
    const familyTags=contextTags.filter(tag=>tag.context_type==="Family"&&tag.family_member_id);
    const filtered=familyTags.filter(tag=>{
      const tx=transactions.find(t=>t.id===tag.transaction_id);
      const haystack=[tx?.merchant,tx?.name,tag.transaction_name,tag.local_date,tag.family_member_name,tag.family_member_nickname].filter(Boolean).join(" ").toLowerCase();
      return (!contextMemberFilter||tag.family_member_id===contextMemberFilter)&&(!contextSearch||haystack.includes(contextSearch.trim().toLowerCase()));
    });
    const memberTotals=contextFamilyMembers.map(member=>({member,count:familyTags.filter(tag=>tag.family_member_id===member.id).length})).filter(x=>x.count>0);
    const maxTotal=Math.max(1,...memberTotals.map(x=>x.count));
    return <>
      <PageHead eyebrow="الماليات · الأسرة" title="سياق حركات الأسرة" subtitle="اربط المصروفات المنشورة بأفراد الأسرة من خلال توزيع المصروفات، وتابع السجل من نفس دفتر Finance." actions={<Button onClick={()=>navigate("family")}>إدارة الأسرة ←</Button>} />
      <Card style={{marginTop:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:12}}><h2 style={{margin:0,fontSize:15}}>إنفاق الأسرة حسب الفرد</h2><Pill>{String(familyTags.length)} حركة مرتبطة</Pill></div>
        {memberTotals.length?<div style={{display:"grid",gap:10}}>{memberTotals.map(({member,total,count})=><div key={member.id}><div style={{display:"flex",justifyContent:"space-between",fontSize:11,gap:10}}><b>{member.display_name}</b><span>{count} حركة</span></div><div style={{height:8,background:"#ECEEEA",borderRadius:99,overflow:"hidden",marginTop:6}}><div style={{height:"100%",width:(count/maxTotal*100)+"%",background:C.green,borderRadius:99}}/></div></div>)}</div>:<div style={{padding:18,textAlign:"center",color:C.muted,fontSize:12}}>لا توجد حركات أسرة مرتبطة بعد. أضف أفراد الأسرة أولًا، ثم اربط الحركة بالفرد عند تسجيلها.</div>}
      </Card>
      <Card style={{marginTop:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,flexWrap:"wrap",marginBottom:12}}><h2 style={{margin:0,fontSize:15}}>الحركات المرتبطة بأفراد الأسرة</h2><Pill>{String(filtered.length)} نتيجة</Pill></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:8,marginBottom:12}}>
          <input value={contextSearch} onChange={e=>setContextSearch(e.target.value)} placeholder="ابحث باسم الحركة أو الفرد" style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit",minWidth:0}}/>
          <select value={contextMemberFilter} onChange={e=>setContextMemberFilter(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:"9px 10px",font:"inherit"}}><option value="">كل أفراد الأسرة</option>{contextFamilyMembers.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select>
        </div>
        <Table columns={[["date","التاريخ"],["transaction","الحركة"],["member","فرد الأسرة"],["amount","المبلغ"],["type","النوع"]]} rows={filtered.map((tag,i)=>{const tx=transactions.find(t=>t.id===tag.transaction_id)||tag;return{id:tag.transaction_id||i,date:tx?.local_date||"—",transaction:tx?.merchant||tx?.name||tag.transaction_name||"حركة مالية",member:tag.family_member_name||contextFamilyMembers.find(m=>m.id===tag.family_member_id)?.display_name||"—",amount:tx?.amount!=null?displayMoney(tx.amount,tx.currency):displayMoney(tag.amount,tag.currency),type:"مصروف",raw:tx};})} empty="لا توجد حركات مرتبطة بأفراد الأسرة بهذه الفلاتر"/>
        <div style={{marginTop:10,color:C.muted,fontSize:11,lineHeight:1.8}}>إدارة الأفراد والميزانيات والمخصصات والتقارير من قسم الأسرة. لا يوجد وسم شخصي منفصل، وربط المشاريع سيُضاف عند اكتمال Projects OS.</div>
      </Card>
    </>;
  }

  function accountsPage() {
    const filteredAccounts=accounts.filter(a=>(accountTypeFilter==="all"||a.account_type===accountTypeFilter)&&(!accountSearch||a.name.toLowerCase().includes(accountSearch.trim().toLowerCase())));
    return <>
      <PageHead eyebrow="الماليات · الحسابات" title="الحسابات" subtitle="مساحة لمراجعة أرصدة الحسابات وحالة التسوية والوصول لتفاصيل كل حساب." actions={<Button onClick={actions.onAddAccount}>＋ حساب جديد</Button>} />
      <div className="finance-v2-grid" style={{marginTop:14}}>
        <Stat label="إجمالي الأرصدة" value={displayMoney(balanceTotal)} note="من الحسابات المحمّلة"/>
        <Stat label="عدد الحسابات" value={String(accounts.length)} note="كل الأنواع"/>
        <Stat label="بطاقات ائتمان" value={String(accounts.filter(a=>a.account_type==="Credit Card").length)} note="حسابات ائتمانية"/>
        <Stat label="تحتاج تسوية" value={String(accounts.filter(a=>a.needs_reconciliation).length)} note="تحتاج مراجعة" tone="negative"/>
      </div>
      <div className="finance-page-intro" style={{marginTop:20}}><div><h2>محفظة الحسابات</h2><p>اختر حسابًا لفتح تفاصيله ومراجعة حركاته.</p></div><Pill tone="positive">الأرصدة من الدفتر</Pill></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,190px),1fr))",gap:8,marginBottom:12}}>
        <input value={accountSearch} onChange={e=>setAccountSearch(e.target.value)} placeholder="ابحث باسم الحساب" style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit",minWidth:0}}/>
        <select value={accountTypeFilter} onChange={e=>setAccountTypeFilter(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit"}}><option value="all">كل أنواع الحسابات</option>{[...new Set(accounts.map(a=>a.account_type).filter(Boolean))].map(type=><option key={type} value={type}>{type}</option>)}</select>
      </div>
      {filteredAccounts.length?<div className="finance-account-grid">{filteredAccounts.map((a,i)=><article key={a.id||i} className="finance-account-card">
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,position:"relative",zIndex:1}}><span className="finance-account-icon">{a.account_type==="Cash"?"◉":a.account_type==="Credit Card"?"▣":a.account_type==="Investment"?"◈":"▤"}</span><Pill tone={a.needs_reconciliation?"warning":"positive"}>{a.needs_reconciliation?"تحتاج تسوية":"متطابق"}</Pill></div>
        <div style={{fontSize:11,color:C.muted,fontWeight:800,marginTop:14}}>{a.account_type||"حساب مالي"}</div><div style={{fontSize:14,fontWeight:900,marginTop:4,position:"relative",zIndex:1}}>{a.name}</div>
        <div style={{fontSize:23,fontWeight:950,letterSpacing:"-.5px",marginTop:12,position:"relative",zIndex:1}}>{displayMoney(a.balance,a.currency)}</div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,marginTop:14,paddingTop:11,borderTop:"1px solid "+C.line,position:"relative",zIndex:1}}><span style={{fontSize:10,color:C.muted}}>الرصيد الحالي</span><Button secondary onClick={()=>actions.onOpenAccount?.(a)}>فتح الحساب ←</Button></div>
      </article>)}</div>:<Card style={{textAlign:"center",padding:28,color:C.muted}}>لا توجد حسابات تطابق البحث أو الفلتر الحالي.</Card>}
    </>;
  }

  function budgetsPage() {
    const rows=(budgetInsights?.categories?.length?budgetInsights.categories.filter(b=>b.budget_id||Number(b.spent||0)>0):budgets.filter(b=>b.category_id));
    const filteredRows=rows.filter(b=>(!budgetSearch||(b.category_name||"").toLowerCase().includes(budgetSearch.trim().toLowerCase()))&&(budgetRiskFilter==="all"||(budgetRiskFilter==="unbudgeted"&&!b.budget_id)||(budgetRiskFilter==="over"&&b.budget_id&&Number(b.spent||0)>Number(b.budget_amount||0))||(budgetRiskFilter==="near"&&b.budget_id&&Number(b.spent||0)<=Number(b.budget_amount||0)&&Number(b.spent||0)/Math.max(1,Number(b.budget_amount||0))>=.8)));
    const planned=rows.reduce((sum,b)=>sum+Number(b.budget_amount||0),0),spent=rows.reduce((sum,b)=>sum+Number(b.spent||0),0);
    const now=new Date(),daysInMonth=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),monthPace=Math.round(now.getDate()/daysInMonth*100);
    const chartRows=rows.filter(b=>b.budget_id&&Number(b.budget_amount)>0).map(b=>({label:b.category_name||"فئة",value:Math.max(0,Math.min(100,Number(b.spent||0)/Number(b.budget_amount)*100))}));
    return <>
      <div className="finance-v2-grid">
        <Stat label="إجمالي الحدود" value={displayMoney(planned)} note="ميزانيات الفئات"/>
        <Stat label="المصروف الفعلي" value={displayMoney(spent)} note="من الحركات المسجلة" tone="negative"/>
        <Stat label="المتبقي" value={displayMoney(planned-spent)} note="بعد المصروف الفعلي" tone={planned-spent>=0?"positive":"negative"}/>
        <Stat label="فئات متجاوزة" value={String(rows.filter(b=>b.budget_id&&Number(b.spent||0)>Number(b.budget_amount||0)).length)} note="تحتاج مراجعة" tone="negative"/>
      </div>
      <div className="finance-page-intro" style={{marginTop:18}}><div><h2>أداء الإنفاق حسب الفئة</h2><p>قارن الفعلي بالحد المخطط وتابع الفئات التي تقترب من السقف.</p></div><Pill>{filteredRows.length} فئة</Pill></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:8,marginBottom:12}}>
        <input value={budgetSearch} onChange={e=>setBudgetSearch(e.target.value)} placeholder="ابحث باسم الفئة" style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit",minWidth:0}}/>
        <select value={budgetRiskFilter} onChange={e=>setBudgetRiskFilter(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:10,padding:"11px 12px",font:"inherit"}}><option value="all">كل الحالات</option><option value="over">متجاوزة الحد</option><option value="near">قريبة من الحد</option><option value="unbudgeted">إنفاق بلا ميزانية</option></select>
      </div>
      {filteredRows.length?<div className="finance-budget-grid">{filteredRows.map((b,i)=>{const amount=Number(b.budget_amount||0),actual=Number(b.spent||0),remaining=amount-actual,over=amount>0&&remaining<0,pct=amount>0?Math.min(100,actual/amount*100):0;return <article key={b.budget_id||i} className="finance-budget-card">
        <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><b style={{fontSize:13}}>{b.category_name||"فئة"}</b><Pill tone={over?"negative":amount>0&&pct>=80?"warning":amount>0?"positive":"neutral"}>{over?"تجاوز الحد":amount>0&&pct>=80?"قريب من الحد":amount>0?"ضمن الحد":"بلا ميزانية"}</Pill></div>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:8,marginTop:17}}><span style={{fontSize:10,color:C.muted}}>المصروف الفعلي</span><b style={{fontSize:19,fontWeight:950}}>{displayMoney(actual)}</b></div>
        <div style={{height:9,background:"#EDF1ED",borderRadius:99,overflow:"hidden",marginTop:10}}>{amount>0&&<div style={{height:"100%",width:pct+"%",background:over?"#B42318":pct>=80?"#D49A32":"#176B4D",borderRadius:99,transition:"width .3s ease"}}/>}</div>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:10,color:C.muted,marginTop:8}}><span>{amount>0?"الحد "+displayMoney(amount):"لم يتم تحديد حد"}</span><b style={{color:over?C.red:C.green}}>{amount>0?Math.round(pct)+"%":"—"}</b></div>
        <div style={{borderTop:"1px solid "+C.line,marginTop:12,paddingTop:10,display:"flex",justifyContent:"space-between",gap:8,fontSize:11}}><span style={{color:C.muted}}>المتبقي</span><b style={{color:over?C.red:C.green}}>{b.budget_id?displayMoney(remaining):"غير محدد"}</b></div>
      </article>})}</div>:<Card style={{textAlign:"center",padding:28,color:C.muted}}>لا توجد فئات مطابقة للفلاتر الحالية.</Card>}
      <FinanceChart title="نسبة استهلاك الحدود حسب الفئة" rows={chartRows} valueLabel={v=>v.toFixed(0)+"%"} empty="لا توجد ميزانيات محددة لعرض الرسم بعد."/>
    </>;
  }

  function wealthPage(overrideTab = null) {
    const tab = overrideTab || wealthTab;
    return <>
      <PageHead eyebrow="الماليات · الثروة" title="الثروة" subtitle="الأصول والاستثمارات والديون وصافي الثروة في مسار واحد." />
      <Segmented items={[["overview","نظرة عامة"],["investments","الاستثمارات"],["debts","الديون"]]} value={tab} onChange={setWealthTab}/>
      {tab==="overview" && <>
        <section className="finance-wealth-hero">
          <div className="finance-wealth-primary">
            <div style={{fontSize:11,color:"rgba(255,255,255,.72)",fontWeight:800}}>صافي الثروة الحالي</div>
            <div style={{fontSize:"clamp(27px,3.5vw,38px)",fontWeight:950,marginTop:8,letterSpacing:"-.7px"}}>{netWorth?.net_worth==null?"غير متاح":displayMoney(netValue)}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.68)",marginTop:7}}>القيمة المحسوبة من سجلات الأصول والالتزامات الحالية.</div>
          </div>
          <div className="finance-wealth-breakdown">
            <div><div style={{fontSize:10,color:C.muted}}>إجمالي الأصول</div><div style={{fontSize:16,fontWeight:900,marginTop:5}}>{netWorth?.assets_total==null?"غير متاح":displayMoney(netWorth.assets_total)}</div></div>
            <div><div style={{fontSize:10,color:C.muted}}>إجمالي الالتزامات</div><div style={{fontSize:16,fontWeight:900,marginTop:5,color:C.red}}>{netWorth?.payables_total==null?"غير متاح":displayMoney(netWorth.payables_total)}</div></div>
            <div><div style={{fontSize:10,color:C.muted}}>السيولة بالحسابات</div><div style={{fontSize:16,fontWeight:900,marginTop:5}}>{displayMoney(balanceTotal)}</div></div>
            <div><div style={{fontSize:10,color:C.muted}}>لقطات محفوظة</div><div style={{fontSize:16,fontWeight:900,marginTop:5}}>{netWorthSnapshots.length}</div></div>
          </div>
        </section>
        <FinanceChart title="مكونات الثروة الحالية" rows={[{label:"الأصول",value:Number(netWorth?.assets_total||0)},{label:"الديون",value:Number(netWorth?.payables_total||0)},{label:"السيولة",value:balanceTotal}].filter(x=>x.value>0)} empty="لا توجد قيم مالية متاحة لعرض الرسم."/>
        <Card style={{marginTop:12}}><div style={{display:"flex",justifyContent:"space-between",gap:10,alignItems:"center"}}><div><h2 style={{margin:0,fontSize:15}}>تاريخ صافي الثروة</h2><div style={{color:C.muted,fontSize:10,marginTop:4}}>اللقطات المحفوظة فقط؛ لا يتم توليد تاريخ تقديري.</div></div><Pill>{netWorthSnapshots.length} لقطة</Pill></div><FinanceChart title="تغير صافي الثروة عبر اللقطات" rows={netWorthSnapshots.slice(-12).map(x=>({id:x.id,label:new Date(x.snapshot_at).toLocaleDateString("ar-EG",{month:"short",year:"2-digit"}),value:Number(x.value_base)}))} valueLabel={v=>displayMoney(v)} empty="لا توجد لقطات محفوظة لعرض الرسم بعد."/></Card>
      </>}
      {tab==="investments" && (legacyAssets ? React.cloneElement(legacyAssets,{openCreate:autoOpenAddType==="asset",onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("asset")}) : <Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>المراكز</h2><Table columns={[["name","المركز"],["type","النوع"],["qty","الكمية"],["value","القيمة"],["return","العائد"]]} rows={assets.map((a,i)=>({id:a.id||i,name:a.name||a.asset_name||"أصل",type:a.asset_type||"استثمار",qty:a.quantity||"—",value:displayMoney(a.current_value||a.value||0,a.currency),return:a.return_pct==null?"غير متاح":<Pill tone="positive">+{a.return_pct}%</Pill>}))}/></Card>)}
      {tab==="debts" && (legacyDebt ? React.cloneElement(legacyDebt,{openCreate:autoOpenAddType==="debt",onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("debt")}) : <Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>الديون والأقساط</h2><Table columns={[["name","الدين"],["balance","الرصيد"],["installment","القسط"],["due","الاستحقاق"],["status","الحالة"]]} rows={debts.map((d,i)=>({id:d.id||i,name:d.name||"دين",balance:displayMoney(d.remaining_balance||d.balance||0,d.currency),installment:displayMoney(d.installment_amount||0,d.currency),due:d.next_due_date||"—",status:<Pill tone="warning">قائم</Pill>}))}/></Card>)}
      
    </>;
  }

  function planningPage() {
    const title = planningTab === "budgets" ? "الميزانيات" : planningTab === "goals" ? "الأهداف المالية" : "التقارير";
    const subtitle = planningTab === "budgets" ? "خطط للإنفاق وتابع الفعلي والمتبقي لكل فئة." : planningTab === "goals" ? "تابع أهداف الادخار والتقدم المالي من نفس دفتر الماليات." : "حلّل الدخل والمصروف والتدفقات من بياناتك الفعلية.";
    return <>
      <PageHead eyebrow="الماليات · التخطيط" title={title} subtitle={subtitle}
        actions={planningTab === "budgets"
          ? <><Button secondary onClick={actions.onRollover}>نسخ من الشهر السابق</Button><Button onClick={()=>{setBudgetSaveError("");setShowBudgetForm(true);}}>＋ إضافة ميزانية</Button></>
          : planningTab === "reports" ? <Button secondary onClick={actions.onExport}>تصدير</Button> : <Button onClick={()=>setAutoOpenAddType("goal")}>＋ إضافة هدف</Button>}
      />
      <Segmented items={[["budgets","الميزانيات"],["goals","الأهداف المالية"],["reports","التقارير"]]} value={planningTab} onChange={value=>{setPlanningTab(value);navigate("planning");}}/>
      {planningTab==="budgets" && budgetsPage()}
      {planningTab==="goals" && (legacyGoals ? React.cloneElement(legacyGoals,{openCreate:autoOpenAddType==="goal",onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("goal")}) : <>
        <section className="finance-planning-hero"><div style={{fontSize:10,color:"rgba(255,255,255,.7)",fontWeight:800}}>SAVINGS GOALS</div><h2 style={{fontSize:21,margin:"7px 0"}}>خطط لما تريد تحقيقه</h2><p style={{fontSize:11,color:"rgba(255,255,255,.76)",margin:0}}>تابع المبالغ المحققة مقابل المستهدفات المسجلة.</p><div style={{fontSize:25,fontWeight:950,marginTop:17}}>{goals.length} هدف مالي</div></section>
        <div className="finance-goal-grid">{goals.map((g,i)=>{const current=Number(g.current_amount||g.progress||0),target=Number(g.target_amount||g.target||0),pct=target>0?Math.min(100,current/target*100):0;return <article className="finance-goal-card" key={g.id||i}>
          <div style={{display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}><span style={{fontSize:10,color:C.muted,fontWeight:800}}>{g.goal_type||"هدف ادخار"}</span><Pill tone={pct>=100?"positive":"neutral"}>{pct>=100?"مكتمل":"قيد التقدم"}</Pill></div>
          <h3 style={{fontSize:15,margin:"13px 0 5px"}}>{g.name||"هدف مالي"}</h3>
          <div style={{fontSize:10,color:C.muted}}>المبلغ المحقق</div><div style={{fontSize:22,fontWeight:950,marginTop:4}}>{displayMoney(current,g.currency||baseCurrency)}</div>
          <div style={{height:9,background:"#EDF1ED",borderRadius:99,overflow:"hidden",marginTop:13}}><div style={{height:"100%",width:pct+"%",background:"#176B4D",borderRadius:99}}/></div>
          <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:10,color:C.muted,marginTop:8}}><span>المستهدف {displayMoney(target,g.currency||baseCurrency)}</span><b style={{color:C.green}}>{Math.round(pct)}%</b></div>
        </article>})}{!goals.length&&<Card style={{gridColumn:"1/-1",textAlign:"center",padding:28,color:C.muted}}>لا توجد أهداف مالية مسجلة حتى الآن.</Card>}</div>
      </>)}
      {planningTab==="reports" && <div style={{display:"grid",gap:14,marginTop:14}}>
        {legacyReports || <>
          <section className="finance-planning-hero"><div style={{fontSize:10,color:"rgba(255,255,255,.7)",fontWeight:800}}>FINANCE REPORTS</div><h2 style={{fontSize:21,margin:"7px 0"}}>ملخص الأداء المالي</h2><p style={{fontSize:11,color:"rgba(255,255,255,.76)",margin:0}}>قراءة مبنية على الحركات المسجلة في الدفتر، دون توليد قيم تقديرية.</p><div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:10,marginTop:20}}>
            <div><div style={{fontSize:10,color:"rgba(255,255,255,.7)"}}>الدخل</div><b style={{fontSize:19}}>{displayMoney(income)}</b></div><div><div style={{fontSize:10,color:"rgba(255,255,255,.7)"}}>المصروف</div><b style={{fontSize:19}}>{displayMoney(expense)}</b></div><div><div style={{fontSize:10,color:"rgba(255,255,255,.7)"}}>صافي التدفق</div><b style={{fontSize:19}}>{displayMoney(net)}</b></div>
          </div></section>
          <div className="finance-v2-two"><FinanceChart title="الدخل مقابل المصروف" rows={[{label:"الدخل",value:income},{label:"المصروف",value:expense}].filter(x=>x.value>0)} empty="لا توجد حركات دخل أو مصروف كافية للرسم."/><FinanceChart title="صافي التدفق" rows={[{label:"صافي التدفق",value:Math.max(0,net)},{label:"عجز التدفق",value:Math.max(0,-net)}].filter(x=>x.value>0)} empty="لا يوجد صافي تدفق مسجل للفترة."/></div>
        </>}
      </div>}
    </>;
  }
  function familyPage() {
    return <>
      <PageHead eyebrow="الماليات · الأسرة والتقارير" title="الأسرة" subtitle="المخصصات والإنفاق والحسابات المنفصلة لكل فرد، مع خصوصية واضحة." actions={<Button onClick={actions.onAddFamily}>＋ فرد</Button>} />
      <Segmented items={[["overview","نظرة عامة"],["people","الأفراد"],["allocations","الميزانيات والمخصصات"],["reports","التقارير"]]} value={familyTab} onChange={setFamilyTab}/>
      {familyTab==="overview" && <><div className="finance-v2-grid" style={{marginTop:12}}><Stat label={"إنفاق الأسرة · "+month} value={displayMoney(family.total_spend||0)} note={"من "+displayMoney(family.total_budget||0)}/><Stat label="مخصصات مستحقة" value={String(family.due_allocations||0)} /><Stat label="عهد مفتوحة" value={String(family.open_custodies||0)} /><Stat label="تحتاج توزيعًا" value={String(family.needs_distribution||0)} /></div><Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>الأفراد</h2><Table columns={[["name","الفرد"],["budget","الميزانية"],["spent","المصروف"],["status","الحالة"]]} rows={(family.members||[]).map((m,i)=>({id:m.id||i,name:m.name||"فرد",budget:displayMoney(m.budget||0),spent:displayMoney(m.spent||0),status:<Pill tone={Number(m.spent||0)>Number(m.budget||0)?"negative":"positive"}>{Number(m.spent||0)>Number(m.budget||0)?"تجاوز":"ضمن الحد"}</Pill>}))}/></Card></>}
      {familyTab==="people" && <Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>أفراد الأسرة</h2><Table columns={[["name","الاسم"],["relation","الصلة"],["budget","إنفاق نوفمبر"],["allocation","المخصص"],["action",""]]} rows={(family.members||[]).map((m,i)=>({id:m.id||i,name:m.name||"—",relation:m.relation||"—",budget:displayMoney(m.spent||0)+" من "+displayMoney(m.budget||0),allocation:m.allocation||"لا يوجد",action:<Button secondary onClick={()=>actions.onOpenFamily?.(m)}>فتح</Button>}))}/></Card>}
      {familyTab==="allocations" && <Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>المخصصات</h2><Table columns={[["member","الفرد"],["amount","المبلغ"],["cadence","الدورية"],["next","القادم"],["status","الحالة"]]} rows={(family.allocations||[]).map((a,i)=>({id:a.id||i,member:a.member_name||"—",amount:displayMoney(a.amount||0,a.currency),cadence:a.cadence||"شهري",next:a.next_date||"—",status:<Pill tone="positive">مؤكد</Pill>}))}/></Card>}
      {familyTab==="reports" && <Card style={{marginTop:12}}><h2 style={{marginTop:0,fontSize:15}}>تقارير الأسرة</h2><div className="finance-v2-three"><Stat label="إجمالي الإنفاق" value={displayMoney(family.total_spend||0)}/><Stat label="الميزانية" value={displayMoney(family.total_budget||0)}/><Stat label="المتبقي" value={displayMoney((family.total_budget||0)-(family.total_spend||0))} tone="positive"/></div></Card>}
    </>;
  }

  function fallback() {
    return <Card><PageHead eyebrow="الماليات" title="هذه الصفحة جزء من النسخة الجديدة" subtitle="تم توحيد تجربة الماليات حول التبويبات الجديدة. استخدم التنقل العلوي للوصول إلى القسم المطلوب."/><Button onClick={()=>setPage("dashboard")}>العودة للنظرة العامة</Button></Card>;
  }

  const pageNode = activePage==="dashboard" ? dashboard()
    : activePage==="transactions" || activePage==="inbox" || activePage==="recurring" ? transactionsPage()
    : activePage==="projects" ? (legacyProjects || fallback())
    : activePage==="planning" || activePage==="budgets" || activePage==="goals" || activePage==="reports" ? planningPage()
    : activePage==="wealth" || activePage==="assets" || activePage==="debts" || activePage==="networth" ? wealthPage()
    : activePage==="settings" ? settingsPage()
    : activePage==="accounts" ? accountsPage()
    : activePage==="categories" ? categoriesPage()
    : activePage==="fx" || activePage==="currencies" ? (legacyCurrencies || currenciesPage())
    : activePage==="context-tags" ? contextTagsPage()
    : ["family","family-cash"].includes(activePage) ? <><Segmented items={[["family","مركز الأسرة"],["family-cash","العُهد ومصروفات الأفراد"]]} value={activePage} onChange={value=>navigate(value)}/>{activePage==="family"?(legacyFamily||fallback()):(legacyFamilyCash||fallback())}</>
    : activePage==="projects" ? (legacyProjects || fallback())
    : fallback();

  return (
    <Shell
      page={activePage}
      setPage={navigate}
      onAdd={()=>setShowAddChooser(true)}
      onRefresh={actions.onRefresh}
      hideBalances={hideBalances}
      setHideBalances={setHideBalances}
      isDemo={isDemo}
    >
      {pageNode}
      <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowBudgetForm(false);}} style={{position:"fixed",inset:0,zIndex:1300,background:"rgba(20,37,29,.72)",display:showBudgetForm?"grid":"none",placeItems:"center",padding:16}}><div role="dialog" aria-modal="true" aria-label="إضافة ميزانية" style={{background:C.surface,width:"min(620px,100%)",maxHeight:"calc(100vh - 32px)",overflowY:"auto",borderRadius:18,padding:20,boxShadow:"0 18px 60px rgba(0,0,0,.18)"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><h2 style={{margin:0,fontSize:17}}>إعداد ميزانية الفترة</h2><button type="button" onClick={()=>setShowBudgetForm(false)} style={{border:0,background:"transparent",fontSize:24,cursor:"pointer"}}>×</button></div>
        {budgetSaveError&&<div role="alert" style={{background:C.redSoft,color:C.red,padding:10,borderRadius:9,fontSize:11,marginBottom:10}}>{budgetSaveError}</div>}<form onSubmit={async e=>{e.preventDefault();setBudgetSaveError("");const result=await actions.onSaveBudget?.({period:budgetPeriod,category_id:budgetDraft.category_id,budget_amount:budgetDraft.budget_amount,notes:budgetDraft.notes});if(result?.ok){setShowBudgetForm(false);setBudgetDraft({category_id:"",budget_amount:"",notes:""});}else setBudgetSaveError(result?.error||"تعذّر حفظ الميزانية.");}} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:10,alignItems:"end"}}>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>الشهر<input type="month" value={budgetPeriod} onChange={e=>setBudgetPeriod(e.target.value)} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",minWidth:0}}/></label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>التصنيف<select required value={budgetDraft.category_id} onChange={e=>setBudgetDraft(v=>({...v,category_id:e.target.value}))} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",minWidth:0}}><option value="">اختر فئة المصروف</option>{categories.filter(c=>c.kind==="Expense"||c.kind==="Both").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>الحد المالي<input required type="number" min="0" step="0.01" value={budgetDraft.budget_amount} onChange={e=>setBudgetDraft(v=>({...v,budget_amount:e.target.value}))} placeholder="0.00" style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",minWidth:0}}/></label>
          <label style={{display:"grid",gap:6,fontSize:11,color:C.muted}}>ملاحظات<input value={budgetDraft.notes} onChange={e=>setBudgetDraft(v=>({...v,notes:e.target.value}))} style={{border:"1px solid "+C.line,borderRadius:9,padding:10,font:"inherit",minWidth:0}}/></label>
          <div><Button disabled={!budgetDraft.category_id||budgetDraft.budget_amount===""}>＋ حفظ الميزانية</Button></div>
        </form></div></div>
      {showAddChooser && <div role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAddChooser(false);}} style={{position:"fixed",inset:0,zIndex:1200,background:"rgba(20,37,29,.68)",display:"grid",placeItems:"center",padding:16}}>
        <div role="dialog" aria-modal="true" aria-label="اختيار نوع الإضافة" style={{background:C.surface,width:"min(560px,100%)",borderRadius:18,padding:20,boxShadow:"0 18px 60px rgba(0,0,0,.18)"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}><div><div style={{fontSize:10,color:C.green,fontWeight:900}}>إضافة جديدة</div><h2 style={{margin:"5px 0 0",fontSize:19}}>ما نوع العملية التي تريد إضافتها؟</h2></div><button type="button" onClick={()=>setShowAddChooser(false)} style={{border:0,background:"transparent",fontSize:24,cursor:"pointer",color:C.muted}}>×</button></div>
          <div className="finance-v2-three" style={{marginTop:16}}>
            {[
              ["transaction","حركة مالية","دخل أو مصروف أو تحويل"],
              ["debt","دين / قسط","دين جديد أو التزام"],
              ["budget","ميزانية","حد إنفاق لفئة وفترة"],
              ["asset","أصل","أصل أو استثمار جديد"],
              ["recurring","متكرر / اشتراك","دفعة دورية وتنبيهاتها"]
            ].map(([kind,label,desc])=><button key={kind} type="button" onClick={()=>{setShowAddChooser(false);if(kind==="transaction"){setTransactionDraft(createTransactionDraft(baseCurrency));setTransactionSplitMode(false);setTransactionSplitRows([{category_id:"",amount:""},{category_id:"",amount:""}]);setShowTransactionForm(true);return;}setAutoOpenAddType(kind);if(kind==="budget"){setPlanningTab("budgets");setBudgetSaveError("");setShowBudgetForm(true);return;}if(kind==="recurring"){setTxSubTab("recurring");return;}}} style={{textAlign:"right",border:"1px solid "+C.line,background:C.surface,borderRadius:13,padding:14,cursor:"pointer",fontFamily:"inherit",minHeight:92}}>
              <div style={{fontSize:13,fontWeight:900,color:C.ink}}>{label}</div><div style={{fontSize:10,color:C.muted,lineHeight:1.7,marginTop:6}}>{desc}</div>
            </button>)}
          </div>
        </div>
      </div>}
      {autoOpenAddType==="debt" && activePage!=="debts" && legacyDebt ? React.cloneElement(legacyDebt,{openCreate:true,onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("debt")}) : null}
      {autoOpenAddType==="asset" && activePage!=="assets" && legacyAssets ? React.cloneElement(legacyAssets,{openCreate:true,onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("asset")}) : null}
      {autoOpenAddType==="recurring" && activePage!=="recurring" && legacyRecurring ? React.cloneElement(legacyRecurring,{openCreate:true,onCreateHandled:()=>setAutoOpenAddType(""),onRequestAdd:()=>setAutoOpenAddType("recurring")}) : null}
      <TransactionCreateModal open={showTransactionForm} draft={transactionDraft} setDraft={setTransactionDraft} splitMode={transactionSplitMode} setSplitMode={setTransactionSplitMode} splitRows={transactionSplitRows} setSplitRows={setTransactionSplitRows} accounts={accounts} categories={categories} goals={goals} contextFamilyMembers={contextFamilyMembers} baseCurrency={baseCurrency} saving={actions.transactionSaving} error={data?.error||""} onSave={async()=>{const result=await actions.onSaveTransaction?.(transactionDraft,transactionSplitMode,transactionSplitRows);if(result?.ok){setShowTransactionForm(false);setTransactionDraft(createTransactionDraft(baseCurrency));setTransactionSplitMode(false);setTransactionSplitRows([{category_id:"",amount:""},{category_id:"",amount:""}]);}}} onClose={()=>{setShowTransactionForm(false);setTransactionDraft(createTransactionDraft(baseCurrency));}} />
      <TransactionSheet transaction={selectedTransaction} categories={categories} accounts={accounts} baseCurrency={baseCurrency} contextTags={contextTags} contextFamilyMembers={data?.contextFamilyMembers||[]} onSaveContext={actions.onSaveContext} onClose={() => setSelectedTransaction(null)} />
    </Shell>
  );
}
