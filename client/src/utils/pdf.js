// PDF Generation utility using browser print API (no external dependencies)

const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

function printHTML(html, filename) {
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8">
    <title>${filename}</title>
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Helvetica, Arial, sans-serif; font-size: 10pt; color: #222; }
      .header { background: #1b4f8a; color: white; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; }
      .header-left h1 { font-size: 13pt; font-weight: bold; }
      .header-left p { font-size: 8pt; opacity: 0.85; }
      .header-right { text-align: right; }
      .header-right h2 { font-size: 14pt; font-weight: bold; text-transform: uppercase; }
      .header-right p { font-size: 7pt; opacity: 0.85; }
      .content { padding: 14px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 9pt; }
      th { background: #1b4f8a; color: white; padding: 6px 8px; text-align: left; font-weight: bold; }
      td { padding: 5px 8px; border: 1px solid #ddd; }
      tr:nth-child(even) td { background: #f8fafc; }
      .info-box { background: #ebf2fb; border-radius: 4px; padding: 10px 14px; margin: 10px 0; }
      .net-bar { background: #1b4f8a; color: white; border-radius: 3px; padding: 8px 14px; display: flex; justify-content: space-between; font-weight: bold; font-size: 12pt; margin: 10px 0; }
      .footer { border-top: 1px solid #ddd; padding: 6px 14px; font-size: 7pt; color: #999; display: flex; justify-content: space-between; margin-top: 20px; }
      .signatures { display: flex; justify-content: space-between; margin-top: 30px; font-size: 9pt; }
      .sig-block { text-align: center; }
      .sig-line { border-bottom: 1px solid #333; width: 120px; margin: 20px auto 4px; }
      .right { text-align: right; }
      @media print { body { margin: 0; } }
    </style>
  </head><body>${html}<script>window.onload=function(){window.print();}<\/script></body></html>`);
  win.document.close();
}

function headerHTML(company, title) {
  const logo = company.logo ? `<img src="${company.logo}" style="height:48px;width:48px;object-fit:contain;margin-right:12px;flex-shrink:0;" />` : '';
  const ids = [
    company.if_fiscal  ? `IF: ${company.if_fiscal}`   : '',
    company.ice        ? `ICE: ${company.ice}`         : '',
    company.rc         ? `RC: ${company.rc}`           : '',
    company.cnssEmployeur ? `CNSS: ${company.cnssEmployeur}` : '',
    company.patente    ? `Patente: ${company.patente}` : '',
  ].filter(Boolean).join('  |  ');
  const contact = [
    company.telephone ? `Tél: ${company.telephone}` : '',
    company.email     ? `Email: ${company.email}`   : '',
  ].filter(Boolean).join('  |  ');
  return `<div class="header">
    <div class="header-left" style="display:flex;align-items:center;">
      ${logo}
      <div>
        <h1>${company.nom || 'Organisation'}</h1>
        ${company.adresse ? `<p>${company.adresse}</p>` : ''}
        ${contact ? `<p style="font-size:7.5pt;opacity:0.9;">${contact}</p>` : ''}
      </div>
    </div>
    <div class="header-right">
      <h2>${title}</h2>
      ${ids ? `<p style="font-size:7pt;opacity:0.85;margin-top:3px;">${ids}</p>` : ''}
    </div>
  </div>`;
}

function footerHTML() {
  return `<div class="footer"><span>&nbsp;</span></div>`;
}

// ── Payslip PDF ───────────────────────────────────────────────────────────────
export function generatePayslipPDF(emp, payroll, company) {
  const rows = [
    ['Salaire de base',          '+', Number(payroll.salaire_base||0).toLocaleString('fr-MA') + ' DH', '#222'],
    ['Primes & Avantages',       '+', Number(payroll.primes||0).toLocaleString('fr-MA') + ' DH', '#16a34a'],
    ['Heures supplémentaires',   '+', Number(payroll.heures_sup||0).toLocaleString('fr-MA') + ' DH', '#16a34a'],
    ['Allocations familiales',   '+', Number(payroll.allocations||0).toLocaleString('fr-MA') + ' DH', '#16a34a'],
    ['Retenues / Absences',      '−', Number(payroll.deductions||0).toLocaleString('fr-MA') + ' DH', '#dc2626'],
    ['Avances sur salaire',      '−', Number(payroll.avances||0).toLocaleString('fr-MA') + ' DH', '#dc2626'],
  ];
  const net = Number(payroll.net_a_payer || 0);
  const photoHtml = emp.photo
    ? `<img src="${emp.photo}" style="height:90px;width:90px;object-fit:cover;border-radius:8px;border:3px solid #1b4f8a;flex-shrink:0;" />`
    : `<div style="height:90px;width:90px;border-radius:8px;border:3px solid #1b4f8a;background:#ebf2fb;display:flex;align-items:center;justify-content:center;font-size:30px;flex-shrink:0;">👤</div>`;

  const html = `
    ${headerHTML(company, 'Fiche de Paie')}
    <div class="content">
      <div style="display:flex;align-items:center;gap:16px;background:#ebf2fb;border-radius:8px;padding:14px 16px;margin-bottom:14px;border-left:4px solid #1b4f8a;">
        ${photoHtml}
        <div style="flex:1;">
          <p style="font-size:14pt;font-weight:bold;color:#1b4f8a;margin-bottom:4px;">${emp.nom || '—'}</p>
          <table style="border:none;margin:0;font-size:9pt;width:auto;">
            <tr><td style="border:none;padding:2px 12px 2px 0;color:#555;font-weight:600;">Matricule</td><td style="border:none;padding:2px 0;font-family:monospace;">${emp.matricule||'—'}</td></tr>
            <tr><td style="border:none;padding:2px 12px 2px 0;color:#555;font-weight:600;">Poste</td><td style="border:none;padding:2px 0;">${emp.poste||'—'}</td></tr>
            <tr><td style="border:none;padding:2px 12px 2px 0;color:#555;font-weight:600;">Département</td><td style="border:none;padding:2px 0;">${emp.departement||'—'}</td></tr>
            <tr><td style="border:none;padding:2px 12px 2px 0;color:#555;font-weight:600;">N° CNSS</td><td style="border:none;padding:2px 0;font-family:monospace;">${emp.numeroCNSS||'—'}</td></tr>
            <tr><td style="border:none;padding:2px 12px 2px 0;color:#555;font-weight:600;">Période</td><td style="border:none;padding:2px 0;font-weight:bold;color:#1b4f8a;">${MONTHS[(payroll.mois||1)-1]} ${payroll.annee||'—'}</td></tr>
          </table>
        </div>
      </div>
      <table>
        <thead><tr><th>Élément de paie</th><th style="text-align:center;width:40px;"></th><th class="right">Montant</th></tr></thead>
        <tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td style="text-align:center;font-weight:bold;color:${r[3]};">${r[1]}</td><td class="right" style="font-weight:600;color:${r[3]};">${r[2]}</td></tr>`).join('')}</tbody>
      </table>
      <div class="net-bar" style="margin-top:12px;"><span>NET À PAYER</span><span style="font-size:14pt;">${net.toLocaleString('fr-MA')} DH</span></div>
      ${payroll.observations ? `<p style="font-size:8pt;color:#555;margin-top:8px;">📝 Observations: ${payroll.observations}</p>` : ''}
      <div class="signatures" style="margin-top:40px;">
        <div class="sig-block"><div class="sig-line"></div><p>Signature de l'employé(e)</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>Cachet & Signature de l'employeur</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `fiche_paie_${emp.nom}_${payroll.mois}_${payroll.annee}`);
}

// ── Salary Receipt Sheet (annual) ─────────────────────────────────────────────
export function generateSalaryReceiptPDF(emp, payrollData, company) {
  const rows = MONTHS.map((m, i) => {
    const pr = payrollData.find(p => p.mois === i + 1);
    return `<tr><td><strong>${m}</strong></td><td class="right">${pr ? Number(pr.net_a_payer||0).toLocaleString('fr-MA') + ' DH' : '—'}</td><td></td><td></td></tr>`;
  });
  const html = `
    ${headerHTML(company, 'Feuille de Réception des Salaires')}
    <div class="content">
      <div class="info-box">
        <strong style="color:#1b4f8a;">${emp.nom||'—'}</strong><br/>
        <span>Poste: ${emp.poste||'—'} | Matricule: ${emp.matricule||'—'}</span>
      </div>
      <table>
        <thead><tr><th>Mois</th><th>Montant (DH)</th><th>Date de réception</th><th>Signature</th></tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
    ${footerHTML()}`;
  printHTML(html, `reception_salaires_${emp.nom}`);
}

// ── Bank Transfer Order ───────────────────────────────────────────────────────
export function generateVirementPDF(rows, company, month, year) {
  const mLabel = `${MONTHS[month-1]} ${year}`;
  const total = rows.reduce((s,r) => s + Number(r.montant||0), 0);
  const bodyRows = rows.map((r,i) => `<tr>
    <td style="text-align:center">${i+1}</td>
    <td>${r.nom}</td>
    <td>${r.nomBanque||'—'}</td>
    <td style="font-family:monospace;font-size:8pt">${r.rib||'—'}</td>
    <td class="right"><strong>${Number(r.montant||0).toLocaleString('fr-MA')} DH</strong></td>
  </tr>`);
  const html = `
    ${headerHTML(company, 'Ordre de Virement Bancaire')}
    <div class="content">
      <p style="font-size:9pt;margin-bottom:8px;">Nous vous prions de bien vouloir effectuer le virement des montants ci-dessous au profit des salariés concernés.</p>
      ${(company.nomBanqueSociete||company.ribSociete) ? `<div class="info-box" style="font-size:8.5pt;color:#1b4f8a;">Banque: ${company.nomBanqueSociete||'—'} | Compte: ${company.ribSociete||'—'} | Période: ${mLabel}</div>` : ''}
      <table>
        <thead><tr><th>N°</th><th>Nom & Prénom</th><th>Banque</th><th>RIB</th><th>Montant</th></tr></thead>
        <tbody>${bodyRows.join('')}
        <tr style="background:#1b4f8a;color:white;">
          <td colspan="4"><strong>TOTAL — ${rows.length} virement(s)</strong></td>
          <td class="right"><strong>${total.toLocaleString('fr-MA')} DH</strong></td>
        </tr>
        </tbody>
      </table>
      <div class="signatures" style="justify-content:flex-end;">
        <div class="sig-block"><div class="sig-line"></div><p>Cachet & Signature de l'Employeur</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `ordre_virement_${MONTHS[month-1]}_${year}`);
}

// ── Attendance Sheet ──────────────────────────────────────────────────────────
export function generateAttendancePDF(employees, date, company, site) {
  const label = site && site !== 'Tous' ? ` — Site: ${site}` : '';
  const dateStr = date ? new Date(date).toLocaleDateString('fr-FR',{weekday:'long',year:'numeric',month:'long',day:'numeric'}) : '';
  const rows = employees.map((e,i) => `<tr><td style="text-align:center">${i+1}</td><td>${e.nom}</td><td>${e.departement||'—'}</td><td style="min-width:80px"></td><td style="min-width:80px"></td><td style="min-width:80px"></td></tr>`);
  const html = `
    ${headerHTML(company, `Feuille de Présence${label}`)}
    <div class="content">
      <p style="font-size:9pt;margin-bottom:8px;">Date: ${dateStr} | Effectif: ${employees.length}</p>
      <table>
        <thead><tr><th>N°</th><th>Nom & Prénom</th><th>Département</th><th>Entrée (Signature)</th><th>Sortie (Signature)</th><th>Observations</th></tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
    ${footerHTML()}`;
  printHTML(html, `feuille_presence_${date||'date'}`);
}

// ── Work Certificate ──────────────────────────────────────────────────────────
export function generateAttestationPDF(emp, company, objet) {
  const dateRef = emp.dateDeclarationCNSS
    ? new Date(emp.dateDeclarationCNSS).toLocaleDateString('fr-FR')
    : (emp.dateEmbauche ? new Date(emp.dateEmbauche).toLocaleDateString('fr-FR') : '—');
  const today = new Date().toLocaleDateString('fr-FR',{year:'numeric',month:'long',day:'numeric'});
  const civilite = emp.sexe === 'F' ? 'Madame' : 'Monsieur';
  const bodyText = `
    <p>Le soussigné, ${company.nom}, certifie par la présente que :</p><br/>
    <p>${civilite} ${emp.nom}, titulaire de la CIN N° ${emp.cin||'—'},</p>
    ${emp.numeroCNSS ? `<p>affilié(e) à la CNSS sous le N° ${emp.numeroCNSS},</p>` : ''}
    <p>est employé(e) au sein de notre structure en qualité de ${emp.poste||'—'},</p>
    <p>au département ${emp.departement||'—'}, et ce depuis le ${dateRef}.</p><br/>
    <p>${objet ? `Cette attestation est délivrée pour : ${objet}.` : 'Cette attestation est délivrée pour servir et valoir ce que de droit.'}</p><br/>
    <p>Fait à ${company.adresse||'—'}, le ${today}.</p>`;
  const html = `
    ${headerHTML(company, 'Attestation de Travail')}
    <div class="content" style="line-height:1.8;padding-top:20px;">${bodyText}
      <div class="signatures" style="justify-content:flex-end;margin-top:40px;">
        <div class="sig-block"><div class="sig-line"></div><p>Cachet & Signature</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `attestation_${emp.nom}`);
}

// ── Employee Profile Sheet ────────────────────────────────────────────────────
export function generateEmployeePDF(emp, company) {
  const photoHtml = emp.photo
    ? `<img src="${emp.photo}" style="height:110px;width:110px;object-fit:cover;border-radius:8px;border:3px solid #1b4f8a;flex-shrink:0;" />`
    : `<div style="height:110px;width:110px;border-radius:8px;border:3px solid #1b4f8a;background:#ebf2fb;display:flex;align-items:center;justify-content:center;font-size:36px;flex-shrink:0;">👤</div>`;

  function row(label, value) {
    if (!value) return '';
    return `<tr><td style="color:#555;font-weight:600;padding:5px 14px 5px 0;width:38%;border-bottom:1px solid #f0f0f0;font-size:8.5pt;">${label}</td><td style="padding:5px 0;border-bottom:1px solid #f0f0f0;font-size:8.5pt;">${value}</td></tr>`;
  }
  function section(title, rows) {
    return `<div style="margin-bottom:14px;">
      <p style="background:#1b4f8a;color:white;font-weight:bold;font-size:9pt;padding:4px 10px;border-radius:3px;margin-bottom:6px;">${title}</p>
      <table style="width:100%;border-collapse:collapse;">${rows}</table>
    </div>`;
  }

  const html = `
    ${headerHTML(company, 'Fiche Employé')}
    <div class="content">
      <div style="display:flex;align-items:center;gap:18px;background:#ebf2fb;border-radius:8px;padding:16px;margin-bottom:18px;border-left:5px solid #1b4f8a;">
        ${photoHtml}
        <div style="flex:1;">
          <p style="font-size:15pt;font-weight:bold;color:#1b4f8a;margin-bottom:4px;">${emp.nom||'—'}</p>
          <p style="font-size:10pt;color:#444;margin-bottom:3px;">${emp.poste||'—'}${emp.departement?` · ${emp.departement}`:''}</p>
          ${emp.matricule?`<p style="font-family:monospace;font-size:9pt;color:#1b4f8a;font-weight:700;">${emp.matricule}</p>`:''}
          <p style="font-size:9pt;color:${emp.archived?'#b45309':'#16a34a'};font-weight:600;margin-top:4px;">${emp.archived?'● Archivé':'● Actif'}</p>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div>
          ${section('👤 Informations personnelles',
            row('CIN', emp.cin) +
            row('Sexe', emp.sexe==='F'?'Féminin':'Masculin') +
            row('Date de naissance', emp.dateNaissance) +
            row('Téléphone', emp.telephone) +
            row('Email', emp.email) +
            row('Adresse', emp.adresse) +
            row('Contact urgence', emp.urgenceNom?`${emp.urgenceNom}${emp.urgenceTel?' — '+emp.urgenceTel:''}`:null)
          )}
          ${section('🏦 Informations bancaires',
            row('Banque', emp.nomBanque) +
            row('RIB', emp.rib) +
            row('Mode de paiement', emp.modePaiement) +
            row('Salaire mensuel', emp.salaire?Number(emp.salaire).toLocaleString('fr-MA')+' DH':null)
          )}
        </div>
        <div>
          ${section('💼 Informations professionnelles',
            row('Date d\'embauche', emp.dateEmbauche) +
            (emp.typeContrat && emp.typeContrat !== 'Indéterminé' ? row('Type de contrat', emp.typeContrat) : '') +
            row('Date fin contrat', emp.dateFinContrat) +
            row('Site d\'affectation', emp.site)
          )}
          ${section('🏥 CNSS',
            row('N° CNSS', emp.numeroCNSS) +
            row('Date déclaration', emp.dateDeclarationCNSS)
          )}
          ${emp.notes?section('📝 Notes',`<tr><td colspan="2" style="padding:5px 0;font-size:8.5pt;color:#444;">${emp.notes}</td></tr>`):''}
          ${(emp.warnings||[]).length>0||(emp.permits||[]).length>0?section('📋 Récapitulatif',
            row('Nombre d\'avertissements', (emp.warnings||[]).length>0?String((emp.warnings||[]).length):'') +
            row('Nombre d\'autorisations', (emp.permits||[]).length>0?String((emp.permits||[]).length):'')
          ):''}
        </div>
      </div>
      <div class="signatures" style="margin-top:30px;">
        <div class="sig-block"><div class="sig-line"></div><p>Signature de l'employé(e)</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>Cachet & Signature de l'employeur</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `fiche_employe_${emp.nom||'employe'}`);
}

// ── Warning Letter ───────────────────────────────────────────────────────────
export function generateWarningPDF(emp, company, type, date, content) {
  const today = new Date().toLocaleDateString('fr-FR', {year:'numeric',month:'long',day:'numeric'});
  function ir(label, value) {
    if (!value) return '';
    return `<tr>
      <td style="color:#555;font-weight:600;font-size:8pt;padding:4px 10px 4px 0;border-bottom:1px solid #f0f0f0;white-space:nowrap;">${label}</td>
      <td style="font-size:8pt;padding:4px 0;border-bottom:1px solid #f0f0f0;">${value}</td>
    </tr>`;
  }
  const html = `
    ${headerHTML(company, 'إنذار')}
    <div class="content" style="direction:rtl;text-align:right;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
        <div>
          <p style="background:#f3f4f6;color:#1b4f8a;font-weight:700;font-size:8.5pt;padding:4px 8px;border-radius:3px;margin-bottom:6px;">المعلومات الشخصية</p>
          <table style="width:100%;border-collapse:collapse;">
            ${ir('الاسم الكامل', emp.nom)}
            ${ir('رقم CIN', emp.cin)}
            ${ir('تاريخ الازدياد', emp.dateNaissance)}
            ${ir('الهاتف', emp.telephone)}
            ${ir('العنوان', emp.adresse)}
          </table>
        </div>
        <div>
          <p style="background:#f3f4f6;color:#1b4f8a;font-weight:700;font-size:8.5pt;padding:4px 8px;border-radius:3px;margin-bottom:6px;">المعلومات المهنية</p>
          <table style="width:100%;border-collapse:collapse;">
            ${ir('رقم التسجيل', emp.matricule)}
            ${ir('المنصب', emp.poste)}
            ${ir('القسم', emp.departement)}
            ${ir('تاريخ التوظيف', emp.dateEmbauche)}
            ${emp.typeContrat && emp.typeContrat !== 'Indéterminé' ? ir('نوع العقد', emp.typeContrat) : ''}
          </table>
        </div>
      </div>
      <div class="info-box" style="background:#fff5f5;border:1px solid #fecaca;direction:rtl;text-align:right;">
        <p style="font-weight:700;color:#b91c1c;margin-bottom:8px;font-size:9.5pt;">نوع المخالفة: ${type} &nbsp;|&nbsp; التاريخ: ${date || today}</p>
        <p style="line-height:1.9;font-size:9pt;">${content||''}</p>
      </div>
      <div class="signatures" style="margin-top:36px;">
        <div class="sig-block"><div class="sig-line"></div><p>توقيع الموظف (استلام)</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>ختم وتوقيع الإدارة</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `indar_${emp.nom}`);
}

// ── Permit Request Letter ─────────────────────────────────────────────────────
export function generatePermitPDF(emp, company, permit) {
  const todayAr = new Date().toLocaleDateString('ar-MA', {year:'numeric',month:'long',day:'numeric'});
  function ir(label, value) {
    if (!value) return '';
    return `<tr>
      <td style="color:#555;font-weight:600;font-size:8pt;padding:4px 10px 4px 0;border-bottom:1px solid #f0f0f0;white-space:nowrap;">${label}</td>
      <td style="font-size:8pt;padding:4px 0;border-bottom:1px solid #f0f0f0;">${value}</td>
    </tr>`;
  }
  const html = `
    ${headerHTML(company, 'طلب ترخيص')}
    <div class="content" style="direction:rtl;text-align:right;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px;">
        <div>
          <p style="background:#f3f4f6;color:#1b4f8a;font-weight:700;font-size:8.5pt;padding:4px 8px;border-radius:3px;margin-bottom:6px;">المعلومات الشخصية</p>
          <table style="width:100%;border-collapse:collapse;">
            ${ir('الاسم الكامل', emp.nom)}
            ${ir('رقم CIN', emp.cin)}
            ${ir('تاريخ الازدياد', emp.dateNaissance)}
            ${ir('الهاتف', emp.telephone)}
            ${ir('العنوان', emp.adresse)}
          </table>
        </div>
        <div>
          <p style="background:#f3f4f6;color:#1b4f8a;font-weight:700;font-size:8.5pt;padding:4px 8px;border-radius:3px;margin-bottom:6px;">المعلومات المهنية</p>
          <table style="width:100%;border-collapse:collapse;">
            ${ir('رقم التسجيل', emp.matricule)}
            ${ir('المنصب', emp.poste)}
            ${ir('القسم', emp.departement)}
            ${ir('تاريخ التوظيف', emp.dateEmbauche)}
            ${emp.typeContrat && emp.typeContrat !== 'Indéterminé' ? ir('نوع العقد', emp.typeContrat) : ''}
          </table>
        </div>
      </div>
      <div class="info-box" style="direction:rtl;text-align:right;">
        <table style="width:100%;border-collapse:collapse;">
          ${ir('نوع الطلب', permit?.type)}
          ${ir('التاريخ', permit?.date)}
          ${permit?.heureDebut ? ir('من الساعة', permit.heureDebut) : ''}
          ${permit?.heureFin ? ir('إلى الساعة', permit.heureFin) : ''}
          ${permit?.motif ? ir('السبب', permit.motif) : ''}
        </table>
      </div>
      <p style="margin-top:10px;font-size:8.5pt;">حرر في: ${todayAr}</p>
      <div class="signatures" style="margin-top:36px;">
        <div class="sig-block"><div class="sig-line"></div><p>توقيع المستخدم</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>ختم وتوقيع المشغل</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `tarkhis_${emp.nom}`);
}

// ── Leave Request PDF ─────────────────────────────────────────────────────────
export function generateLeavePDF(leave, emp, company) {
  const today = new Date().toLocaleDateString('fr-FR', {year:'numeric',month:'long',day:'numeric'});
  const html = `
    ${headerHTML(company, 'Demande de Congé')}
    <div class="content">
      <div class="info-box" style="margin-bottom:16px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:9.5pt;">
          <div><span style="color:#555;font-weight:700;font-size:8pt;display:block;margin-bottom:2px;">Nom & Prénom</span><strong>${emp.nom||'—'}</strong></div>
          <div><span style="color:#555;font-weight:700;font-size:8pt;display:block;margin-bottom:2px;">CIN</span>${emp.cin||'—'}</div>
          <div><span style="color:#555;font-weight:700;font-size:8pt;display:block;margin-bottom:2px;">Matricule</span><span style="font-family:monospace;">${emp.matricule||'—'}</span></div>
          <div><span style="color:#555;font-weight:700;font-size:8pt;display:block;margin-bottom:2px;">Poste</span>${emp.poste||'—'}</div>
          <div><span style="color:#555;font-weight:700;font-size:8pt;display:block;margin-bottom:2px;">Département</span>${emp.departement||'—'}</div>
        </div>
      </div>
      <table>
        <thead><tr><th colspan="2">Détails de la demande de congé</th></tr></thead>
        <tbody>
          <tr><td style="color:#555;font-weight:600;width:40%">Type de congé</td><td><strong style="color:#1b4f8a;">${leave.type||'—'}</strong></td></tr>
          <tr><td style="color:#555;font-weight:600;">Date de début</td><td>${leave.dateDebut||'—'}</td></tr>
          <tr><td style="color:#555;font-weight:600;">Date de fin</td><td>${leave.dateFin||'—'}</td></tr>
          <tr><td style="color:#555;font-weight:600;">Nombre de jours</td><td><strong style="font-size:12pt;color:#1b4f8a;">${leave.jours||0} jour(s) ouvrable(s)</strong></td></tr>
          ${leave.motif ? `<tr><td style="color:#555;font-weight:600;">Motif</td><td>${leave.motif}</td></tr>` : ''}
        </tbody>
      </table>
      <p style="margin-top:14px;font-size:8.5pt;color:#555;">Fait à ${company.adresse||'—'}, le ${today}</p>
      <div class="signatures" style="margin-top:40px;justify-content:space-between;">
        <div class="sig-block"><div class="sig-line"></div><p>Signature de l'employé(e)</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>Responsable direct</p></div>
        <div class="sig-block"><div class="sig-line"></div><p>Direction</p></div>
      </div>
    </div>
    ${footerHTML()}`;
  printHTML(html, `conge_${emp.nom||'employe'}_${leave.dateDebut||'date'}`);
}

export const MONTHS_FR = MONTHS;
