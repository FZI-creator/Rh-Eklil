import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Printer, Download, X } from 'lucide-react';
import { Modal, PageHeader, Select, Input, Textarea, Avatar, Table, Badge, EmptyState } from '../components/UI.jsx';
import api from '../utils/api.js';
import { generateWarningPDF, generatePermitPDF } from '../utils/pdf.js';
import { Edit2, Trash2 } from 'lucide-react';

// ═══ Indar (Warning) ═════════════════════════════════════════════════════════
export function WarningModal({ emp, company, onClose, onSave }) {
  const [type, setType]     = useState('غياب');
  const [date, setDate]     = useState(new Date().toISOString().slice(0,10));
  const [nbDays, setNbDays] = useState(1);
  const [content, setContent] = useState('');
  const warnNum = (emp.warnings||[]).length + 1;
  const todayAr = new Date().toLocaleDateString('ar-MA',{year:'numeric',month:'long',day:'numeric'});

  const defaultContent = type === 'غياب'
    ? `تبين للإدارة أنك تغيبت عن العمل لمدة (${nbDays}) يوم/أيام دون الحصول على إذن مسبق، وهو ما يشكل إخلالاً بالتزاماتك المهنية وخرقاً لنظام المؤسسة الداخلي.`
    : `تبين للإدارة أنك تأخرت عن الحضور إلى العمل في التاريخ المذكور أعلاه، وهو ما يشكل إخلالاً بالتزاماتك المهنية وخرقاً لنظام المؤسسة الداخلي.`;

  const handlePrint = () => {
    if (onSave) onSave({ id:Date.now(), num:warnNum, type, date, description:content||defaultContent });
    generateWarningPDF(emp, company, type, date, content||defaultContent);
  };

  const exportWord = () => {
    const logoHtml = company.logo ? `<img src="${company.logo}" style="height:55px;object-fit:contain;"/>` : '';
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">
    <style>body{font-family:Arial,sans-serif;font-size:13pt;color:#1A1A1A;margin:2cm;direction:rtl}
    .title{text-align:center;font-size:16pt;font-weight:bold;color:#8B1A1A;margin:10pt 0 18pt;text-decoration:underline}
    .field{margin-bottom:8pt;line-height:2}.content-box{border:1pt solid #8B1A1A;border-radius:4pt;padding:12pt;margin:14pt 0;line-height:1.9;background:#FFF5F5}
    .sig{display:flex;justify-content:space-between;margin-top:40pt}
    .sig div{text-align:center;min-width:130pt}.sig .line{border-top:1pt solid #888;margin-top:40pt;padding-top:5pt;font-size:10pt;color:#555}
    </style></head><body>
    ${logoHtml ? `<div style="text-align:center;margin-bottom:8pt">${logoHtml}</div>` : ''}
    <div style="text-align:center;font-size:14pt;font-weight:bold;margin-bottom:2pt">${company.nom||''}</div>
    <div style="text-align:center;font-size:10pt;color:#555;margin-bottom:12pt">${company.adresse||''}</div>
    <hr style="border:none;border-top:2pt solid #8B1A1A;margin-bottom:14pt"/>
    <div class="title">إنذار بسبب ${type}</div>
    <div class="field">السيد/السيدة: <strong>${emp.nom}</strong></div>
    <div class="field">المنصب: <strong>${emp.poste||'—'}</strong></div>
    <div class="field">رقم الإنذار: <strong>${warnNum}</strong></div>
    <div class="field">التاريخ: <strong>${date}</strong></div>
    ${type==='غياب'?`<div class="field">عدد أيام الغياب: <strong>${nbDays} يوم</strong></div>`:''}
    <div class="content-box">${content||defaultContent}</div>
    <p>نأمل منك الالتزام بنظام المؤسسة الداخلي.</p>
    <p>حرر في: ${todayAr}</p>
    <div class="sig">
      <div><div class="line">توقيع الموظف (استلام)</div></div>
      <div><div class="line">ختم وتوقيع الإدارة</div></div>
    </div></body></html>`;
    const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`indar_${emp.nom?.replace(/\s+/g,'_')}.doc`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  return (
    <Modal open title="مطبوع الإنذار" onClose={onClose} size="md"
      footer={<>
        <button onClick={onClose} className="btn-secondary">إغلاق</button>
        <button onClick={exportWord} className="btn-secondary">📄 Word</button>
        <button onClick={handlePrint} className="btn-danger">🖨️ طباعة</button>
      </>}>
      <div className="space-y-4">
        <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg p-3 text-sm text-red-700 dark:text-red-400 text-right">
          ⚠️ عدد الإنذارات السابقة: {(emp.warnings||[]).length} · إنذار رقم: {warnNum}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">نوع المخالفة</label>
            <select value={type} onChange={e=>setType(e.target.value)} className="input" dir="rtl">
              <option>غياب</option><option>تأخير</option>
            </select>
          </div>
          <Input label="تاريخ المخالفة" type="date" value={date} onChange={setDate} />
          {type==='غياب' && <Input label="عدد أيام الغياب" type="number" value={nbDays} onChange={v=>setNbDays(Number(v))} />}
        </div>
        <div>
          <label className="label">مضمون الإنذار</label>
          <textarea value={content||defaultContent} onChange={e=>setContent(e.target.value)} rows={5} className="input resize-none" dir="rtl" />
        </div>
      </div>
    </Modal>
  );
}

// ═══ Permit Request (Tarkhis) ════════════════════════════════════════════════
export function PermitModal({ emp, company, onClose, onSave }) {
  const [type, setType]           = useState('غياب');
  const [date, setDate]           = useState(new Date().toISOString().slice(0,10));
  const [heureDebut, setHeureDebut] = useState('');
  const [heureFin, setHeureFin]   = useState('');
  const [motif, setMotif]         = useState('');
  const permitNum = (emp.permits||[]).length + 1;
  const todayAr = new Date().toLocaleDateString('ar-MA',{year:'numeric',month:'long',day:'numeric'});

  const handlePrint = () => {
    const permit = { id:Date.now(), num:permitNum, type, date, heureDebut, heureFin, motif };
    if (onSave) onSave(permit);
    generatePermitPDF(emp, company, permit);
  };

  return (
    <Modal open title="مطبوع طلب ترخيص" onClose={onClose} size="md"
      footer={<>
        <button onClick={onClose} className="btn-secondary">إغلاق</button>
        <button onClick={handlePrint} className="btn-primary">🖨️ طباعة</button>
      </>}>
      <div className="space-y-4">
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg p-3 text-sm text-amber-700 dark:text-amber-400 text-right">
          📌 عدد الطلبات السابقة: {(emp.permits||[]).length} · رقم الطلب: {permitNum}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">نوع الطلب</label>
            <select value={type} onChange={e=>setType(e.target.value)} className="input" dir="rtl">
              <option>غياب</option><option>خروج</option><option>تأخير</option>
            </select>
          </div>
          <Input label="التاريخ" type="date" value={date} onChange={setDate} />
          <Input label="من الساعة" type="time" value={heureDebut} onChange={setHeureDebut} />
          <Input label="إلى الساعة" type="time" value={heureFin} onChange={setHeureFin} />
        </div>
        <div>
          <label className="label">السبب / الدافع</label>
          <textarea value={motif} onChange={e=>setMotif(e.target.value)} rows={3} className="input resize-none" dir="rtl" />
        </div>
      </div>
    </Modal>
  );
}

// ═══ Documents Page ══════════════════════════════════════════════════════════
const DOC_TYPES = [
  {key:'cin',label:'Copie CIN',icon:'🪪'},
  {key:'contrat',label:'Contrat de travail',icon:'📄'},
  {key:'cnss',label:'Attestation CNSS',icon:'🏥'},
  {key:'medical',label:'Certificat médical',icon:'⚕️'},
  {key:'diplome',label:'Diplôme',icon:'🎓'},
  {key:'autre',label:'Autre document',icon:'📁'},
];

export function Documents() {
  const [employees, setEmployees] = useState([]);
  const [selEmp, setSelEmp]       = useState(null);
  const [docs, setDocs]           = useState([]);
  const [search, setSearch]       = useState('');
  const [docType, setDocType]     = useState('cin');
  const [loading, setLoading]     = useState(false);
  const [modal, setModal]         = useState(null);
  const [editWarn, setEditWarn]   = useState(null);
  const [editPermit, setEditPermit] = useState(null);
  const [company, setCompany]     = useState({});
  const fileRef = React.useRef();

  useEffect(()=>{
    api.employees.list().then(e=>setEmployees((Array.isArray(e)?e:[]).filter(x=>!x.archived))).catch(()=>{});
    api.settings.get().then(s=>setCompany(s||{})).catch(()=>{});
  },[]);

  const loadDocs = async (emp) => {
    setSelEmp(emp); setLoading(true);
    const d = await api.documents.list(emp.id).catch(()=>[]);
    setDocs(Array.isArray(d)?d:[]);
    setLoading(false);
  };

  const uploadDoc = async (e) => {
    if (!selEmp) return;
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = async ev => {
      const newDoc = { id:Date.now(), type:docType, name:file.name, data:ev.target.result, addedAt:new Date().toISOString().slice(0,10) };
      // Save in employee docs array
      const empDocs = [...docs, newDoc];
      setDocs(empDocs);
      // Persist
      const updEmp = {...selEmp, documents:[...(selEmp.documents||[]), newDoc]};
      await api.employees.update(selEmp.id, updEmp).catch(()=>{});
    };
    r.readAsDataURL(file);
    e.target.value='';
  };

  const deleteDoc = async (docId) => {
    const newDocs = docs.filter(d=>d.id!==docId);
    setDocs(newDocs);
    const updEmp = {...selEmp, documents: (selEmp.documents||[]).filter(d=>d.id!==docId)};
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
  };

  const saveWarning = async (warn) => {
    const warnings = [...(selEmp.warnings||[]), warn];
    const updEmp = {...selEmp, warnings};
    setSelEmp(updEmp);
    setEmployees(es => es.map(e => e.id===updEmp.id ? updEmp : e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
    setModal(null);
  };

  const savePermit = async (permit) => {
    const permits = [...(selEmp.permits||[]), permit];
    const updEmp = {...selEmp, permits};
    setSelEmp(updEmp);
    setEmployees(es => es.map(e => e.id===updEmp.id ? updEmp : e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
    setModal(null);
  };

  const deleteWarning = async (idx) => {
    const warnings = (selEmp.warnings||[]).filter((_,i)=>i!==idx);
    const updEmp = {...selEmp, warnings};
    setSelEmp(updEmp);
    setEmployees(es=>es.map(e=>e.id===updEmp.id?updEmp:e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
  };

  const deletePermit = async (idx) => {
    const permits = (selEmp.permits||[]).filter((_,i)=>i!==idx);
    const updEmp = {...selEmp, permits};
    setSelEmp(updEmp);
    setEmployees(es=>es.map(e=>e.id===updEmp.id?updEmp:e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
  };

  const updateWarning = async (warn) => {
    const idx = warn._index;
    const warnings = (selEmp.warnings||[]).map((w,i)=>i===idx?{...w, type:warn.type, date:warn.date, description:warn.description}:w);
    const updEmp = {...selEmp, warnings};
    setSelEmp(updEmp);
    setEmployees(es=>es.map(e=>e.id===updEmp.id?updEmp:e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
    setEditWarn(null);
  };

  const updatePermit = async (permit) => {
    const idx = permit._index;
    const permits = (selEmp.permits||[]).map((p,i)=>i===idx?{...p, type:permit.type, date:permit.date, heureDebut:permit.heureDebut, heureFin:permit.heureFin, motif:permit.motif}:p);
    const updEmp = {...selEmp, permits};
    setSelEmp(updEmp);
    setEmployees(es=>es.map(e=>e.id===updEmp.id?updEmp:e));
    await api.employees.update(selEmp.id, updEmp).catch(()=>{});
    setEditPermit(null);
  };

  const filtered = employees.filter(e=>{
    const q=search.toLowerCase();
    return !q || e.nom?.toLowerCase().includes(q) || e.matricule?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <PageHeader title="Gestion des Documents" icon="📁" subtitle="Documents par employé" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Employee list */}
        <div className="card p-4 space-y-3">
          <p className="font-bold text-sm text-gray-700 dark:text-gray-300">👥 Sélectionner un employé</p>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher…" className="input text-sm" />
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {filtered.map(e=>(
              <button key={e.id} onClick={()=>loadDocs(e)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${selEmp?.id===e.id?'bg-primary-50 dark:bg-primary-950 text-primary-700':'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}>
                <Avatar nom={e.nom} photo={e.photo} size={8}/>
                <div className="text-left min-w-0">
                  <p className="font-semibold truncate">{e.nom}</p>
                  <p className="text-xs text-gray-500 font-mono">{e.matricule}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Documents panel */}
        <div className="lg:col-span-2 card p-5">
          {!selEmp ? (
            <EmptyState icon="📁" title="Sélectionnez un employé" subtitle="Cliquez sur un employé pour voir ses documents" />
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3"><Avatar nom={selEmp.nom} photo={selEmp.photo} size={10}/><div><p className="font-bold">{selEmp.nom}</p><p className="text-xs text-gray-500">{selEmp.poste}</p></div></div>
                <div className="flex gap-2 flex-wrap justify-end">
                  <button onClick={()=>setModal('warning')} className="btn-secondary text-sm">⚠️ إنذار</button>
                  <button onClick={()=>setModal('permit')} className="btn-secondary text-sm">📋 ترخيص</button>
                  <select value={docType} onChange={e=>setDocType(e.target.value)} className="input text-sm w-44">
                    {DOC_TYPES.map(d=><option key={d.key} value={d.key}>{d.icon} {d.label}</option>)}
                  </select>
                  <button onClick={()=>fileRef.current.click()} className="btn-primary text-sm"><Plus size={14}/> Ajouter</button>
                  <input type="file" ref={fileRef} onChange={uploadDoc} className="hidden" accept="image/*,.pdf,.doc,.docx" />
                </div>
              </div>
              {/* Warnings History */}
              {(selEmp.warnings||[]).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-1.5 flex items-center gap-2">
                    ⚠️ الإنذارات
                    <span className="bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-400 px-1.5 py-0.5 rounded-full">{(selEmp.warnings||[]).length}</span>
                  </p>
                  <div className="space-y-1">
                    {(selEmp.warnings||[]).map((w,i) => (
                      <div key={w.id||i} className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900 rounded-lg px-3 py-2 text-xs">
                        <span className="bg-red-200 dark:bg-red-900 text-red-800 dark:text-red-300 font-bold px-1.5 py-0.5 rounded flex-shrink-0">#{w.num||i+1}</span>
                        <span className="text-red-700 dark:text-red-400 font-semibold flex-shrink-0">{w.type||'—'}</span>
                        <span className="text-gray-500 flex-shrink-0">{w.date||'—'}</span>
                        <span className="text-gray-600 dark:text-gray-400 line-clamp-1 flex-1">{w.description||''}</span>
                        <button onClick={()=>{ generateWarningPDF(selEmp, company, w.type, w.date, w.description); }} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 text-red-500 flex-shrink-0" title="طباعة">🖨️</button>
                        <button onClick={()=>setEditWarn({...w,_index:i})} className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900 text-amber-600 flex-shrink-0"><Edit2 size={11}/></button>
                        <button onClick={()=>deleteWarning(i)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 text-red-500 flex-shrink-0"><Trash2 size={11}/></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Permits History */}
              {(selEmp.permits||[]).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1.5 flex items-center gap-2">
                    📋 التراخيص
                    <span className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 px-1.5 py-0.5 rounded-full">{(selEmp.permits||[]).length}</span>
                  </p>
                  <div className="space-y-1">
                    {(selEmp.permits||[]).map((p,i) => (
                      <div key={p.id||i} className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900 rounded-lg px-3 py-2 text-xs">
                        <span className="bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded flex-shrink-0">#{p.num||i+1}</span>
                        <span className="text-amber-700 dark:text-amber-400 font-semibold flex-shrink-0">{p.type||'—'}</span>
                        <span className="text-gray-500 flex-shrink-0">{p.date||'—'}</span>
                        <span className="text-gray-600 dark:text-gray-400 line-clamp-1 flex-1">{p.motif||''}</span>
                        <button onClick={()=>generatePermitPDF(selEmp, company, p)} className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900 text-amber-500 flex-shrink-0" title="طباعة">🖨️</button>
                        <button onClick={()=>setEditPermit({...p,_index:i})} className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900 text-amber-600 flex-shrink-0"><Edit2 size={11}/></button>
                        <button onClick={()=>deletePermit(i)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 text-red-500 flex-shrink-0"><Trash2 size={11}/></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {loading ? <div className="text-center py-10 text-gray-400">Chargement…</div> : docs.length===0 ? (
                <EmptyState icon="📂" title="Aucun document" subtitle="Ajoutez des documents pour cet employé" />
              ) : (
                <div className="space-y-2">
                  {docs.map(d=>{
                    const dt = DOC_TYPES.find(x=>x.key===d.type)||DOC_TYPES[DOC_TYPES.length-1];
                    return (
                      <div key={d.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 hover:shadow-sm transition-shadow">
                        <span className="text-xl flex-shrink-0">{dt.icon}</span>
                        <div className="flex-1 min-w-0"><p className="font-medium text-sm truncate">{d.name}</p><p className="text-xs text-gray-500">{dt.label} · {d.addedAt}</p></div>
                        <a href={d.data} download={d.name} className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 hover:text-primary-600 transition-colors"><Download size={14}/></a>
                        <button onClick={()=>deleteDoc(d.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-gray-400 hover:text-red-500 transition-colors"><X size={14}/></button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {modal === 'warning' && selEmp && (
        <WarningModal emp={selEmp} company={company} onClose={()=>setModal(null)} onSave={saveWarning} />
      )}
      {modal === 'permit' && selEmp && (
        <PermitModal emp={selEmp} company={company} onClose={()=>setModal(null)} onSave={savePermit} />
      )}

      {/* Edit Warning Modal */}
      {editWarn && selEmp && (
        <Modal open title="تعديل الإنذار" onClose={()=>setEditWarn(null)} size="md"
          footer={<><button onClick={()=>setEditWarn(null)} className="btn-secondary">إلغاء</button><button onClick={()=>updateWarning(editWarn)} className="btn-primary">💾 حفظ</button></>}>
          <div className="space-y-3">
            <div>
              <label className="label">نوع المخالفة</label>
              <select value={editWarn.type||'غياب'} onChange={e=>setEditWarn(w=>({...w,type:e.target.value}))} className="input" dir="rtl">
                <option>غياب</option><option>تأخير</option>
              </select>
            </div>
            <Input label="التاريخ" type="date" value={editWarn.date||''} onChange={v=>setEditWarn(w=>({...w,date:v}))} />
            <div>
              <label className="label">مضمون الإنذار</label>
              <textarea value={editWarn.description||''} onChange={e=>setEditWarn(w=>({...w,description:e.target.value}))} rows={4} className="input resize-none" dir="rtl" />
            </div>
          </div>
        </Modal>
      )}

      {/* Edit Permit Modal */}
      {editPermit && selEmp && (
        <Modal open title="تعديل الترخيص" onClose={()=>setEditPermit(null)} size="md"
          footer={<><button onClick={()=>setEditPermit(null)} className="btn-secondary">إلغاء</button><button onClick={()=>updatePermit(editPermit)} className="btn-primary">💾 حفظ</button></>}>
          <div className="space-y-3">
            <div>
              <label className="label">نوع الطلب</label>
              <select value={editPermit.type||'غياب'} onChange={e=>setEditPermit(p=>({...p,type:e.target.value}))} className="input" dir="rtl">
                <option>غياب</option><option>خروج</option><option>تأخير</option>
              </select>
            </div>
            <Input label="التاريخ" type="date" value={editPermit.date||''} onChange={v=>setEditPermit(p=>({...p,date:v}))} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="من الساعة" type="time" value={editPermit.heureDebut||''} onChange={v=>setEditPermit(p=>({...p,heureDebut:v}))} />
              <Input label="إلى الساعة" type="time" value={editPermit.heureFin||''} onChange={v=>setEditPermit(p=>({...p,heureFin:v}))} />
            </div>
            <div>
              <label className="label">السبب</label>
              <textarea value={editPermit.motif||''} onChange={e=>setEditPermit(p=>({...p,motif:e.target.value}))} rows={3} className="input resize-none" dir="rtl" />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
