import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../core/supabase.js";
import FinanceChart from "./FinanceChart.jsx";
const INK="#17211D", MUTED="#718078", LINE="#E4EBE6", GREEN="#059669";
const input={width:"100%",boxSizing:"border-box",border:"1px solid #D8E2DB",borderRadius:9,padding:"10px 11px",font:"inherit",fontSize:13,background:"#fff"};
const today=()=>new Date().toLocaleDateString("en-CA",{timeZone:"Africa/Cairo"});
const money=(v,c="EGP")=>{try{return new Intl.NumberFormat("ar-EG",{style:"currency",currency:c,maximumFractionDigits:2}).format(Number(v||0));}catch{return String(v||0)+" "+c;}};
function Field({label,children}){return <label style={{display:"grid",gap:6,fontSize:12,fontWeight:700,color:"#46544B"}}>{label}{children}</label>}
function Card({children,style={}}){return <section className="finance-family-cash-card" style={{background:"#fff",border:"1px solid "+LINE,borderRadius:16,padding:18,boxShadow:"0 5px 18px rgba(24,44,32,.035)",minWidth:0,...style}}>{children}</section>}
function Btn({children,secondary=false,...props}){return <button {...props} style={{border:"1px solid "+(secondary?LINE:GREEN),background:secondary?"#fff":GREEN,color:secondary?INK:"#fff",borderRadius:9,padding:"10px 13px",fontWeight:750,cursor:props.disabled?"not-allowed":"pointer",fontFamily:"inherit",fontSize:12,opacity:props.disabled ? 0.6 : 1}}>{children}</button>}
export default function FinanceFamilyCash({ws,access,isDemo=false}){
 const [members,setMembers]=useState([]),[transactions,setTransactions]=useState([]),[accounts,setAccounts]=useState([]),[advances,setAdvances]=useState([]),[entries,setEntries]=useState([]),[categories,setCategories]=useState([]);
 const [memberId,setMemberId]=useState(""),[transactionId,setTransactionId]=useState(""),[note,setNote]=useState("");
 const [disbursementMemberId,setDisbursementMemberId]=useState(""),[disbursementAccountId,setDisbursementAccountId]=useState(""),[disbursementAmount,setDisbursementAmount]=useState(""),[disbursementDate,setDisbursementDate]=useState(today()),[disbursementCategoryId,setDisbursementCategoryId]=useState(""),[disbursementNote,setDisbursementNote]=useState("");
 const [advanceId,setAdvanceId]=useState(""),[entryType,setEntryType]=useState("Expense"),[amount,setAmount]=useState(""),[date,setDate]=useState(today()),[categoryId,setCategoryId]=useState(""),[description,setDescription]=useState(""),[receipt,setReceipt]=useState("");
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const [advanceSearch,setAdvanceSearch]=useState(""),[advanceMemberFilter,setAdvanceMemberFilter]=useState(""),[entrySearch,setEntrySearch]=useState("");
 const familyLevel=access?.sections?.family;
 const canView=!isDemo&&!!ws?.id&&(access?.owner||((access?.level==="view"||access?.level==="edit")&&familyLevel!=="none"));
 const canEdit=!isDemo&&!!ws?.id&&(access?.owner||(access?.level==="edit"&&familyLevel!=="none"&&familyLevel!=="view"));
 const load=useCallback(async()=>{
  if(!ws?.id||isDemo){setMembers([]);setTransactions([]);setAccounts([]);setAdvances([]);setEntries([]);setCategories([]);setLoading(false);return;}
  setLoading(true);setError("");
  try{
   const [m,t,a,e,ac,c]=await Promise.all([
    supabase.from("finance_family_members").select("id,display_name,status").eq("workspace_id",ws.id).eq("status","Active").order("display_name"),
    supabase.from("finance_transactions").select("id,name,type,status,amount,currency,local_date,merchant,from_account_id").eq("workspace_id",ws.id).in("type",["Expense","Transfer"]).eq("status","Posted").order("local_date",{ascending:false}).limit(300),
    supabase.from("finance_family_cash_advances").select("id,family_member_id,disbursement_transaction_id,account_id,amount,currency,disbursed_on,note,status,created_at").eq("workspace_id",ws.id).order("disbursed_on",{ascending:false}),
    supabase.from("finance_family_cash_entries").select("id,advance_id,entry_type,amount,currency,entry_date,category_id,description,receipt_reference,created_at").eq("workspace_id",ws.id).order("entry_date",{ascending:false}),
    supabase.from("finance_accounts").select("id,name,status,currency").eq("workspace_id",ws.id).in("status",["Active","Archived"]).order("name"),
    supabase.from("finance_categories").select("id,name,kind,archived").eq("workspace_id",ws.id).eq("archived",false).in("kind",["Expense","Both"]).order("name")
   ]);
   for(const r of [m,t,a,e])if(r.error)throw r.error;
   setMembers(m.data||[]);setTransactions(t.data||[]);setAccounts(ac.data||[]);setAdvances(a.data||[]);setEntries(e.data||[]);setCategories(c.error?[]:c.data||[]);
  }catch(err){setError(err?.message||"تعذّر تحميل سجل النقود المصروفة للأفراد. تحقق من تطبيق ترحيل قاعدة البيانات وصلاحيات Family.");}
  finally{setLoading(false);}
 },[ws?.id,isDemo]);
 useEffect(()=>{load();},[load]);
 const memberName=id=>members.find(m=>m.id===id)?.display_name||"فرد مؤرشف";
 const txById=useMemo(()=>Object.fromEntries(transactions.map(t=>[t.id,t])),[transactions]);
 const accountById=useMemo(()=>Object.fromEntries(accounts.map(a=>[a.id,a])),[accounts]);
 const linked=new Set(advances.map(a=>a.disbursement_transaction_id));
 const availableTransactions=transactions.filter(t=>!linked.has(t.id));
 const sourceAccounts=accounts.filter(a=>a.status==="Active"&&a.currency);
 const selected=advances.find(a=>a.id===advanceId);
 const selectedEntries=entries.filter(e=>e.advance_id===advanceId);
 const netUsed=a=>entries.filter(e=>e.advance_id===a.id).reduce((s,e)=>s+(e.entry_type==="Return"?-Number(e.amount):Number(e.amount)),0);
 const remaining=a=>Number(a.amount)-netUsed(a);
 const filteredAdvances=advances.filter(a=>(!advanceMemberFilter||a.family_member_id===advanceMemberFilter)&&(!advanceSearch||[memberName(a.family_member_id),a.note,a.disbursed_on].filter(Boolean).join(" ").toLowerCase().includes(advanceSearch.trim().toLowerCase())));
 const filteredEntries=selectedEntries.filter(e=>!entrySearch||[e.description,e.entry_date,categories.find(c=>c.id===e.category_id)?.name].filter(Boolean).join(" ").toLowerCase().includes(entrySearch.trim().toLowerCase()));
 const advanceChartRows=members.map(m=>({label:m.display_name,value:advances.filter(a=>a.family_member_id===m.id).length})).filter(x=>x.value>0);

 async function disburse(e){
  e.preventDefault();if(!canEdit||saving)return;
  if(!disbursementMemberId||!disbursementAccountId||!(Number(disbursementAmount)>0)||!disbursementDate){setError("اختر الفرد وحساب المصدر وأدخل مبلغًا وتاريخًا صحيحًا.");return;}
  setSaving(true);setError("");setNotice("");
  try{
   const keyRef="family-cash-disbursement-"+crypto.randomUUID();
   const {error:err}=await supabase.rpc("fin_family_cash_disburse",{p_workspace_id:ws.id,p_family_member_id:disbursementMemberId,p_account_id:disbursementAccountId,p_amount:Number(disbursementAmount),p_currency:sourceAccounts.find(a=>a.id===disbursementAccountId)?.currency||"EGP",p_disbursed_on:disbursementDate,p_category_id:disbursementCategoryId||null,p_note:disbursementNote.trim()||null,p_idempotency_key:keyRef});
   if(err)throw err;
   setNotice("تم تسليم المبلغ فعليًا: أُنشئت حركة Expense من الحساب المصدر وأُنشئت العهدة المرتبطة بها.");
   setDisbursementAmount("");setDisbursementNote("");setDisbursementCategoryId("");await load();
  }catch(err){setError(err?.message||"تعذّر تسليم المبلغ. لم يتم إنشاء عهدة منفصلة عن الحركة المالية.");}
  finally{setSaving(false);}
 }
 async function linkTransaction(e){
  e.preventDefault();if(!canEdit||saving)return;if(!memberId||!transactionId){setError("اختر فردًا وحركة مالية مسجلة.");return;}
  setSaving(true);setError("");setNotice("");
  try{const {error:err}=await supabase.rpc("fin_family_cash_link_transaction",{p_workspace_id:ws.id,p_family_member_id:memberId,p_transaction_id:transactionId,p_note:note.trim()||null});if(err)throw err;setNotice("تم ربط حركة الصرف بالفرد. لم يتم إنشاء حركة مالية مكررة.");setTransactionId("");setNote("");await load();}
  catch(err){setError(err?.message||"تعذّر ربط حركة الصرف.");}finally{setSaving(false);}
 }
 async function addEntry(e){
  e.preventDefault();if(!canEdit||saving||!advanceId)return;
  if(!(Number(amount)>0)||!date||!description.trim()){setError("أدخل مبلغًا وتاريخًا ووصفًا.");return;}
  setSaving(true);setError("");setNotice("");
  try{const {error:err}=await supabase.rpc("fin_family_cash_add_entry",{p_workspace_id:ws.id,p_advance_id:advanceId,p_entry_type:entryType,p_amount:Number(amount),p_entry_date:date,p_category_id:categoryId||null,p_description:description.trim(),p_receipt_reference:receipt.trim()||null});if(err)throw err;setNotice(entryType==="Expense"?"تم تسجيل مصروف من العهدة.":"تم تسجيل المبلغ المرتجع.");setAmount("");setDescription("");setReceipt("");await load();}
  catch(err){setError(err?.message||"تعذّر تسجيل الحركة. قد يكون المبلغ أكبر من الرصيد المتبقي.");}finally{setSaving(false);}
 }
 if(isDemo)return <div dir="rtl" style={{color:INK}}><Card><h2>💵 عهد ومصروفات الأفراد</h2><p>اربط حركة صرف مسجلة بفرد، ثم سجّل مصروفاته أو المبلغ الذي أعاده. لا تُحفظ بيانات حقيقية في الوضع التجريبي.</p></Card></div>;
 if(!canView)return <div dir="rtl" style={{color:INK}}><Card><h3>لا توجد صلاحية للوصول إلى عهد ومصروفات الأفراد</h3><p style={{color:MUTED}}>اطلب صلاحية عرض Finance / Family من مالك مساحة العمل.</p></Card></div>;
 return <div className="finance-family-cash" dir="rtl" style={{display:"grid",gap:18,color:INK,width:"100%",minWidth:0}}><style>{`.finance-family-cash{font-family:inherit}.finance-family-cash input:focus,.finance-family-cash select:focus,.finance-family-cash textarea:focus{outline:3px solid rgba(23,107,77,.16);outline-offset:1px;border-color:#77A88C!important}.finance-family-cash button{transition:background .16s ease,border-color .16s ease,transform .16s ease}.finance-family-cash button:hover:not(:disabled){transform:translateY(-1px)}.finance-family-cash-card h3{font-size:15px;letter-spacing:-.2px}.finance-family-cash table{min-width:760px}@media(max-width:600px){.finance-family-cash{gap:13px!important}.finance-family-cash-card{padding:14px!important}}`}</style>
  <div><h2 style={{margin:"0 0 6px"}}>💵 عهد ومصروفات الأفراد</h2><p style={{margin:0,color:MUTED,fontSize:13,lineHeight:1.8}}>اربط حركة صرف موجودة في دفتر الماليات بفرد، ثم سجّل ما أنفقه وما أعاده واعرف الرصيد المتبقي. <b>مصدر المبلغ يظهر من الحساب المرتبط بالحركة الأصلية.</b> مصروفات العهدة هنا سجل توثيقي ولا تُضاف مرة ثانية إلى دفتر الماليات.</p></div>
  {error&&<div role="alert" style={{padding:12,borderRadius:10,background:"#FFF1F0",color:"#B42318"}}>{error}</div>}{notice&&<div role="status" style={{padding:12,borderRadius:10,background:"#ECFDF3",color:"#067647"}}>{notice}</div>}
  {loading?<Card>جارٍ التحميل…</Card>:<>
   {canEdit&&<Card><h3 style={{marginTop:0}}>١. تسليم مبلغ فعلي لفرد</h3><p style={{margin:"0 0 12px",fontSize:12,color:MUTED,lineHeight:1.8}}>هنا يحدث الخصم الحقيقي. اختر حساب Finance الذي سيخرج منه المال؛ النظام ينشئ حركة Expense منشورة ثم ينشئ العهدة المرتبطة بها في نفس العملية. <b>الميزانية والمخصص لا يخصمان أي مبلغ.</b></p><form onSubmit={disburse} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:11}}>
    <Field label="الفرد المستلم"><select required style={input} value={disbursementMemberId} onChange={e=>setDisbursementMemberId(e.target.value)}><option value="">اختر فردًا</option>{members.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select></Field>
    <Field label="حساب المصدر"><select required style={input} value={disbursementAccountId} onChange={e=>setDisbursementAccountId(e.target.value)}><option value="">اختر الحساب الذي سيُخصم منه</option>{sourceAccounts.map(a=><option key={a.id} value={a.id}>{a.name} · {a.currency}</option>)}</select></Field>
    <Field label="المبلغ"><input required type="number" min="0.01" step="0.01" style={input} value={disbursementAmount} onChange={e=>setDisbursementAmount(e.target.value)} placeholder="1000"/></Field>
    <Field label="تاريخ التسليم"><input required type="date" style={input} value={disbursementDate} onChange={e=>setDisbursementDate(e.target.value)}/></Field>
    <Field label="تصنيف المصروف (اختياري)"><select style={input} value={disbursementCategoryId} onChange={e=>setDisbursementCategoryId(e.target.value)}><option value="">تصنيف تلقائي</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    <Field label="ملاحظة"><input style={input} value={disbursementNote} maxLength={500} onChange={e=>setDisbursementNote(e.target.value)} placeholder="مخصص مشتريات المنزل"/></Field>
    <div style={{alignSelf:"end"}}><Btn type="submit" disabled={saving||!members.length||!sourceAccounts.length}>{saving?"جارٍ التنفيذ…":"تسليم المبلغ وإنشاء العهدة"}</Btn></div>
   </form>{!members.length&&<p style={{color:MUTED,fontSize:12}}>أضف أفراد الأسرة أولًا من مركز الأسرة.</p>}{!sourceAccounts.length&&<p style={{color:MUTED,fontSize:12}}>لا توجد حسابات Finance نشطة يمكن الخصم منها.</p>}</Card>}
   <Card><h3 style={{marginTop:0}}>أو: ربط حركة موجودة</h3><p style={{margin:"0 0 10px",fontSize:12,color:MUTED}}>للحركات التي أُنشئت مسبقًا من شاشة الحركات، يمكنك ربطها بفرد دون إنشاء حركة ثانية.</p><form onSubmit={linkTransaction} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:11}}>
    <Field label="الفرد"><select required style={input} value={memberId} onChange={e=>setMemberId(e.target.value)}><option value="">اختر فردًا</option>{members.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select></Field>
    <Field label="حركة الصرف المسجلة"><select required style={input} value={transactionId} onChange={e=>setTransactionId(e.target.value)}><option value="">اختر حركة Expense/Transfer</option>{availableTransactions.map(t=><option key={t.id} value={t.id}>{t.local_date} · {t.name||t.merchant||t.type} · {money(t.amount,t.currency)} · {t.type==="Transfer"?"تحويل":"مصروف"}</option>)}</select></Field>
    <Field label="ملاحظة (اختياري)"><input style={input} value={note} maxLength={500} onChange={e=>setNote(e.target.value)} placeholder="مصروف أسبوعي / عهدة مشتريات"/></Field>
    <div style={{alignSelf:"end"}}><Btn type="submit" disabled={saving||!members.length||!availableTransactions.length}>{saving?"جارٍ الربط…":"ربط الحركة بالفرد"}</Btn></div>
   </form>{!members.length&&<p style={{color:MUTED,fontSize:12}}>أضف أفراد الأسرة أولًا من مركز الأسرة.</p>}{!availableTransactions.length&&<p style={{color:MUTED,fontSize:12}}>لا توجد حركات صرف متاحة للربط.</p>}</Card>
   <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:9}}><div style={{background:"#F5F8F5",border:"1px solid "+LINE,borderRadius:10,padding:12}}><div style={{fontSize:11,color:MUTED}}>إجمالي العُهد</div><b style={{fontSize:20}}>{money(advances.reduce((s,a)=>s+Number(a.amount||0),0),advances[0]?.currency||"EGP")}</b><div style={{fontSize:10,color:MUTED,marginTop:3}}>بحسب عملة السجل الأولى</div></div><div style={{background:"#F5F8F5",border:"1px solid "+LINE,borderRadius:10,padding:12}}><div style={{fontSize:11,color:MUTED}}>المتبقي</div><b style={{fontSize:20}}>{money(advances.reduce((s,a)=>s+remaining(a),0),advances[0]?.currency||"EGP")}</b><div style={{fontSize:10,color:MUTED,marginTop:3}}>بعد المصروفات والمرتجعات</div></div><div style={{background:"#F5F8F5",border:"1px solid "+LINE,borderRadius:10,padding:12}}><div style={{fontSize:11,color:MUTED}}>الحسابات المستخدمة</div><b style={{fontSize:20}}>{new Set(advances.map(a=>a.account_id).filter(Boolean)).size}</b><div style={{fontSize:10,color:MUTED,marginTop:3}}>مصادر صرف فعلية</div></div></div><FinanceChart title="عدد العُهد حسب الفرد" rows={advanceChartRows} empty="لا توجد عُهد مسجلة لعرض الرسم بعد."/><Card><h3 style={{marginTop:0}}>٢. سجل العُهد</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:8,marginBottom:10}}><input value={advanceSearch} onChange={e=>setAdvanceSearch(e.target.value)} placeholder="ابحث باسم الفرد أو التاريخ" style={input}/><select value={advanceMemberFilter} onChange={e=>setAdvanceMemberFilter(e.target.value)} style={input}><option value="">كل أفراد الأسرة</option>{members.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select></div>{filteredAdvances.length?<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr>{["الفرد","تاريخ الصرف","المبلغ","الحساب المصدر","المسجل","المتبقي","الحركة","التفاصيل"].map(h=><th key={h} style={{textAlign:"right",padding:10,borderBottom:"1px solid "+LINE,color:MUTED,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead><tbody>{filteredAdvances.map(a=>{const used=netUsed(a);const t=txById[a.disbursement_transaction_id];return <tr key={a.id}><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{memberName(a.family_member_id)}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{a.disbursed_on}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}><b>{money(a.amount,a.currency)}</b></td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{accountById[a.account_id]?.name||accountById[t?.from_account_id]?.name||"حساب غير محدد"}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{money(used,a.currency)}</td><td style={{padding:10,borderBottom:"1px solid "+LINE,fontWeight:800,color:remaining(a)<0?"#B42318":GREEN}}>{money(remaining(a),a.currency)}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{t?.name||t?.merchant||"حركة مسجلة"}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}><Btn secondary onClick={()=>setAdvanceId(a.id)}>عرض/إضافة مصروفات</Btn></td></tr>})}</tbody></table></div>:<p style={{color:MUTED,fontSize:13}}>لم يتم ربط أي حركات صرف بأفراد بعد.</p>}</Card>
   {selected&&<Card><h3 style={{marginTop:0}}>٣. مصروفات {memberName(selected.family_member_id)} — المتبقي {money(remaining(selected),selected.currency)}</h3><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:8,marginBottom:12}}><div style={{background:"#F5F8F5",borderRadius:9,padding:10}}><div style={{fontSize:10,color:MUTED}}>المبلغ الأصلي</div><b>{money(selected.amount,selected.currency)}</b></div><div style={{background:"#F5F8F5",borderRadius:9,padding:10}}><div style={{fontSize:10,color:MUTED}}>حساب المصدر</div><b>{accountById[selected.account_id]?.name||accountById[txById[selected.disbursement_transaction_id]?.from_account_id]?.name||"حساب غير محدد"}</b></div><div style={{background:"#F5F8F5",borderRadius:9,padding:10}}><div style={{fontSize:10,color:MUTED}}>الحركة الأصلية</div><b>{txById[selected.disbursement_transaction_id]?.name||txById[selected.disbursement_transaction_id]?.merchant||"حركة مسجلة"}</b></div></div>{canEdit&&<form onSubmit={addEntry} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:10,marginBottom:16}}>
    <Field label="نوع الحركة"><select style={input} value={entryType} onChange={e=>setEntryType(e.target.value)}><option value="Expense">مصروف</option><option value="Return">مبلغ مرتجع</option></select></Field>
    <Field label="المبلغ"><input required type="number" min="0.01" step="0.01" style={input} value={amount} onChange={e=>setAmount(e.target.value)}/></Field>
    <Field label="التاريخ"><input required type="date" style={input} value={date} onChange={e=>setDate(e.target.value)}/></Field>
    <Field label="التصنيف"><select style={input} value={categoryId} onChange={e=>setCategoryId(e.target.value)}><option value="">بدون تصنيف</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
    <Field label="الوصف"><input required maxLength={300} style={input} value={description} onChange={e=>setDescription(e.target.value)} placeholder="مثال: مشتريات منزل"/></Field>
    <Field label="مرجع إيصال (اختياري)"><input maxLength={500} style={input} value={receipt} onChange={e=>setReceipt(e.target.value)} placeholder="رقم إيصال أو رابط آمن"/></Field>
    <div style={{alignSelf:"end"}}><Btn type="submit" disabled={saving||remaining(selected)<=0}>{saving?"جارٍ الحفظ…":"تسجيل الحركة"}</Btn></div>
   </form>}
   <input value={entrySearch} onChange={e=>setEntrySearch(e.target.value)} placeholder="ابحث في مصروفات العهدة" style={{...input,marginBottom:10}}/>{filteredEntries.length?<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}><thead><tr>{["التاريخ","النوع","الوصف","التصنيف","المبلغ","الإيصال"].map(h=><th key={h} style={{textAlign:"right",padding:10,borderBottom:"1px solid "+LINE,color:MUTED,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead><tbody>{filteredEntries.map(e=><tr key={e.id}><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{e.entry_date}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{e.entry_type==="Expense"?"مصروف":"مرتجع"}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{e.description}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{categories.find(c=>c.id===e.category_id)?.name||"—"}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{money(e.amount,e.currency)}</td><td style={{padding:10,borderBottom:"1px solid "+LINE}}>{e.receipt_reference||"—"}</td></tr>)}</tbody></table></div>:<p style={{color:MUTED,fontSize:13}}>لا توجد مصروفات مسجلة لهذه العهدة بعد.</p>}
   </Card>}
  </>}
 </div>;
}
