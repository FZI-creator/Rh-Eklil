import * as XLSX from 'xlsx';

export function exportToExcel(data, filename, sheetName = 'Données') {
  const ws = XLSX.utils.aoa_to_sheet(data);
  // Style header row
  const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
  for (let c = range.s.c; c <= range.e.c; c++) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    if (!ws[addr]) continue;
    ws[addr].s = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: '1B4F8A' } }, alignment: { horizontal: 'center' } };
  }
  ws['!cols'] = data[0]?.map(() => ({ wch: 20 })) || [];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0,10)}.xlsx`);
}

export function exportEmployeesExcel(employees) {
  const headers = ['Matricule','Nom','CIN','Sexe','Poste','Département','Site','Date embauche','CNSS','Téléphone','Email','Mode paiement','Statut'];
  const rows = employees.map(e => [
    e.matricule||'', e.nom||'', e.cin||'', e.sexe||'',
    e.poste||'', e.departement||'', e.site||'',
    e.dateEmbauche||'', e.numeroCNSS||'',
    e.telephone||'', e.email||'', e.modePaiement||'',
    e.archived ? 'Archivé' : 'Actif',
  ]);
  exportToExcel([headers, ...rows], 'employes', 'Employés');
}

export function exportPayrollExcel(payrolls) {
  const headers = ['Mois','Année','Employé','Salaire base','Primes','H.Sup','Déductions','Net à payer'];
  const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const rows = payrolls.map(p => [
    MONTHS[(p.mois||1)-1], p.annee,
    p.nom||p.employee_nom||'', p.salaire_base||0,
    p.primes||0, p.heures_sup||0,
    p.deductions||0, p.net_a_payer||0,
  ]);
  exportToExcel([headers, ...rows], 'paie', 'Paie');
}

export function exportAttendanceExcel(records) {
  const headers = ['Date','Employé','Département','Statut','Motif','Heures'];
  const rows = records.map(r => [
    r.date||'', r.nom||'', r.departement||'',
    r.statut||'', r.motif||'', r.heures||'',
  ]);
  exportToExcel([headers, ...rows], 'presences', 'Présences');
}

export function exportVirementExcel(rows, month, year) {
  const MONTHS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const headers = ['N°','Nom & Prénom','Banque','RIB','Montant (DH)'];
  const data = rows.map((r,i) => [i+1, r.nom, r.nomBanque||'—', r.rib||'—', Number(r.montant||0)]);
  data.push(['','','','TOTAL', rows.reduce((s,r)=>s+Number(r.montant||0),0)]);
  exportToExcel([headers, ...data], `virement_${MONTHS[month-1]}_${year}`, 'Virement');
}

// ── Import employees from Excel ───────────────────────────────────────────────
export function importEmployeesFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array', cellDates: true });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

        const FIELD_MAP = {
          'Nom': 'nom', 'NOM': 'nom',
          'Prénom': 'prenom', 'PRENOM': 'prenom', 'prenom': 'prenom',
          'CIN': 'cin', 'cin': 'cin',
          'Téléphone': 'telephone', 'Tel': 'telephone', 'TEL': 'telephone', 'telephone': 'telephone',
          'Adresse': 'adresse', 'adresse': 'adresse',
          'Date de naissance': 'dateNaissance', 'DateNaissance': 'dateNaissance',
          'Date d\'embauche': 'dateEmbauche', 'DateEmbauche': 'dateEmbauche',
          'Département': 'departement', 'Departement': 'departement', 'departement': 'departement',
          'Poste': 'poste', 'poste': 'poste',
          'Salaire': 'salaire', 'salaire': 'salaire',
          'Type de contrat': 'typeContrat', 'TypeContrat': 'typeContrat',
          'RIB': 'rib', 'rib': 'rib',
          'CNSS': 'numeroCNSS', 'NumeroCNSS': 'numeroCNSS',
        };

        const employees = rows.map(row => {
          const emp = {};
          Object.entries(row).forEach(([key, val]) => {
            const field = FIELD_MAP[key.trim()];
            if (field && val !== '') {
              let v = String(val).trim();
              if (v instanceof Date) v = v.toISOString().slice(0,10);
              emp[field] = v;
            }
          });
          if (!emp.nom && emp.prenom) emp.nom = emp.prenom;
          else if (emp.nom && emp.prenom) emp.nom = `${emp.nom} ${emp.prenom}`;
          delete emp.prenom;
          return emp;
        }).filter(e => e.nom || e.cin);

        resolve(employees);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
    reader.readAsArrayBuffer(file);
  });
}
