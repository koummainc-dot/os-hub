import React from "react";

const GREEN = "#176B4D";
const BLUE = "#2458E8";
const RED = "#C46B62";
const MUTED = "#718078";
const LINE = "#E4EBE6";
const PALETTE = [BLUE, "#16B8D4", GREEN, "#D6A13B", "#8B79D8", RED];

function Empty({ text }) {
  return <div style={{ padding: "22px 8px", textAlign: "center", color: MUTED, fontSize: 12 }}>{text}</div>;
}

export default function FinanceChart({
  title,
  rows = [],
  empty = "لا توجد بيانات كافية لعرض الرسم",
  valueLabel = value => String(value),
  note,
  variant = "bars",
}) {
  const clean = rows.filter(row => Number.isFinite(Number(row.value)));
  const max = Math.max(1, ...clean.map(row => Math.abs(Number(row.value))));

  return <section style={{ background:"#fff", border:"1px solid "+LINE, borderRadius:16, padding:17, minWidth:0, boxShadow:"0 5px 18px rgba(24,44,32,.025)" }}>
    <div style={{ display:"flex", justifyContent:"space-between", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:14 }}>
      <h3 style={{ margin:0, fontSize:14, color:"#17211D", fontWeight:900 }}>{title}</h3>
      {note && <span style={{ fontSize:10, color:MUTED }}>{note}</span>}
    </div>
    {!clean.length ? <Empty text={empty}/> : variant === "trend" ? (() => {
      const series = [
        { key:"income", label:"الدخل", color:GREEN },
        { key:"expense", label:"المصروف", color:BLUE },
      ];
      const maxY = Math.max(1, ...clean.flatMap(row => [Number(row.income)||0, Number(row.expense)||0]));
      const x = i => clean.length < 2 ? 50 : 12 + i * (276 / (clean.length - 1));
      const y = value => 104 - (Math.max(0, Number(value)||0) / maxY) * 88;
      return <div>
        <svg viewBox="0 0 300 132" role="img" aria-label={title} style={{ width:"100%", height:"auto", display:"block", overflow:"visible" }}>
          {[16,60,104].map(v=><line key={v} x1="10" x2="290" y1={v} y2={v} stroke="#EDF1EE" strokeDasharray="3 4"/>)}
          {series.map(item=><g key={item.key}>
            <polyline fill="none" stroke={item.color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={clean.map((row,i)=>x(i)+","+y(row[item.key])).join(" ")}/>
            {clean.map((row,i)=><circle key={row.key||i} cx={x(i)} cy={y(row[item.key])} r="3" fill="#fff" stroke={item.color} strokeWidth="2"><title>{row.label}: {valueLabel(Number(row[item.key])||0,row)}</title></circle>)}
          </g>)}
        </svg>
        <div style={{ display:"grid", gridTemplateColumns:"repeat("+Math.min(clean.length,6)+",minmax(0,1fr))", gap:4, marginTop:2 }}>
          {clean.map((row,i)=><span key={row.key||i} style={{textAlign:"center",fontSize:9,color:MUTED,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span>)}
        </div>
        <div style={{display:"flex",gap:14,flexWrap:"wrap",marginTop:13,fontSize:10,color:MUTED}}>
          {series.map(item=><span key={item.key} style={{display:"inline-flex",alignItems:"center",gap:6}}><i style={{width:8,height:8,borderRadius:99,background:item.color}}/>{item.label}</span>)}
        </div>
      </div>;
    })() : variant === "donut" ? (() => {
      const total = clean.reduce((sum,row)=>sum+Math.max(0,Number(row.value)),0);
      const circumference = 2*Math.PI*43;
      let offset = 0;
      return <div style={{display:"grid",gridTemplateColumns:"minmax(112px,.85fr) minmax(0,1.15fr)",gap:14,alignItems:"center"}}>
        <div style={{position:"relative",width:"100%",maxWidth:160,margin:"0 auto"}}>
          <svg viewBox="0 0 112 112" role="img" aria-label={title} style={{width:"100%",display:"block",transform:"rotate(-90deg)"}}>
            <circle cx="56" cy="56" r="43" fill="none" stroke="#EEF2EF" strokeWidth="13"/>
            {clean.map((row,i)=>{const value=Math.max(0,Number(row.value));const length=total?value/total*circumference:0;const dash=length;const current=offset;offset+=length;return <circle key={row.id||row.label||i} cx="56" cy="56" r="43" fill="none" stroke={row.color||PALETTE[i%PALETTE.length]} strokeWidth="13" strokeLinecap="round" strokeDasharray={dash+" "+(circumference-dash)} strokeDashoffset={-current}><title>{row.label}: {valueLabel(value,row)}</title></circle>;})}
          </svg>
          <div style={{position:"absolute",inset:0,display:"grid",placeContent:"center",textAlign:"center",pointerEvents:"none"}}><b style={{fontSize:18,color:"#17211D"}}>{valueLabel(total)}</b><span style={{fontSize:9,color:MUTED}}>الإجمالي</span></div>
        </div>
        <div style={{display:"grid",gap:10,minWidth:0}}>
          {clean.map((row,i)=><div key={row.id||row.label||i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,fontSize:10,minWidth:0}}>
            <span style={{display:"inline-flex",alignItems:"center",gap:6,minWidth:0,color:"#46534B"}}><i style={{width:8,height:8,borderRadius:99,background:row.color||PALETTE[i%PALETTE.length],flex:"0 0 auto"}}/><span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span></span>
            <b style={{whiteSpace:"nowrap",color:"#17211D"}}>{total?Math.round(Number(row.value)/total*100):0}%</b>
          </div>)}
        </div>
      </div>;
    })() : <div style={{display:"grid",gap:11}}>
      {clean.slice(0,12).map((row,index)=><div key={row.id||row.label||index}>
        <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:11,marginBottom:5}}>
          <span style={{color:"#34433B",minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{row.label}</span>
          <b style={{color:"#17211D",whiteSpace:"nowrap"}}>{valueLabel(Number(row.value),row)}</b>
        </div>
        <div role="img" aria-label={row.label+": "+valueLabel(Number(row.value),row)} style={{height:8,background:"#EEF2EF",borderRadius:99,overflow:"hidden"}}>
          <div style={{height:"100%",width:(Math.abs(Number(row.value))/max*100)+"%",background:row.color||GREEN,borderRadius:99}}/>
        </div>
      </div>)}
    </div>}
  </section>;
}
