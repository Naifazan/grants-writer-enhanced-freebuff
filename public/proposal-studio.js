'use strict';

// Proposal Studio redesign — six workspaces. Overrides window.renderStudio.
// Rule-based, browser-local; no AI model. State stored in the shared studio record.

const PS_WORKSPACES = [
  { id: 'grant', label: '1. Grant Information', short: 'Grant' },
  { id: 'eligibility', label: '2. Eligibility & Compliance', short: 'Eligibility' },
  { id: 'structure', label: '3. Application Structure', short: 'Structure' },
  { id: 'development', label: '4. Proposal Development', short: 'Development' },
  { id: 'budget', label: '5. Budget & MEAL', short: 'Budget & MEAL' },
  { id: 'review', label: '6. Review & Export', short: 'Review & Export' }
];

let psActive = 'grant';
let psState_ = null;

function psState() {
  if (psState_) return psState_;
  psState_ = orgEnsureWorkspace();
  psMigrate(psState_);
  return psState_;
}
function psSaveState() { try { studioSave(psState()); } catch (e) { } }
function psMigrate(s) {
  s.grant = s.grant || {};
  s.structure = Array.isArray(s.structure) ? s.structure : [];
  s.eligibility = s.eligibility || { notes: '' };
  s.project = s.project || {};
  s.meal = s.meal || { outcome: '', indicators: [] };
  s.budgetLines = Array.isArray(s.budgetLines) ? s.budgetLines : [];
  s.qa = s.qa || { notes: '' };
  // migrate old questions
  if (!s.structure.length && Array.isArray(s.questions) && s.questions.length) {
    s.structure = s.questions.map((q, i) => ({
      id: 'q' + i, section: q.section || 'Application form', question: q.question || '',
      limit: '', required: false, attachment: false, answer: q.answer || '', notes: ''
    }));
  }
  // migrate old budget
  if (!s.budgetLines.length && Array.isArray(s.budget) && s.budget.length) {
    s.budgetLines = s.budget.map((b, i) => ({
      id: 'b' + i, category: 'Direct costs', name: b.name || '', qty: b.qty || 1, unit: b.unit || 0, currency: b.currency || 'USD'
    }));
  }
  // migrate logframe
  if (!s.meal.indicators.length && s.logframe) {
    s.meal.outcome = s.meal.outcome || s.outcome || '';
  }
  // sync flat org-derived fields
  orgSyncFlatFields(s);
  s.organization = s.organization || {};
}

function psUid(prefix) { return prefix + Math.random().toString(36).slice(2, 9); }

function psCollect() {
  const s = psState();
  // grant
  const g = s.grant;
  ['donor','callTitle','url','deadline','country','amount','duration','priorities','sourceText'].forEach(k => {
    const el = document.getElementById('psG_' + k);
    if (el) g[k] = el.value;
  });
  // project
  const p = s.project;
  ['title','country','sector','target','problem','objective','activities','summary'].forEach(k => {
    const el = document.getElementById('psP_' + k);
    if (el) p[k] = el.value;
  });
  // structure answers
  const items = document.querySelectorAll('[data-ps-structure]');
  const arr = [];
  items.forEach(row => {
    const id = row.dataset.psStructure;
    const get = (sel) => row.querySelector(sel);
    arr.push({
      id,
      section: get('[data-ps-sec]')?.value || '',
      question: get('[data-ps-q]')?.value || '',
      limit: get('[data-ps-limit]')?.value || '',
      required: !!get('[data-ps-req]')?.checked,
      attachment: !!get('[data-ps-att]')?.checked,
      answer: get('[data-ps-ans]')?.value || '',
      notes: get('[data-ps-notes]')?.value || ''
    });
  });
  s.structure = arr;
  // eligibility notes
  const en = document.getElementById('psE_notes');
  if (en) s.eligibility.notes = en.value;
  // meal
  const m = s.meal;
  const mo = document.getElementById('psM_outcome');
  if (mo) m.outcome = mo.value;
  const mi = document.getElementById('psM_indicators');
  if (mi) {
    // parse from table
    const rows = document.querySelectorAll('[data-ps-ind]');
    m.indicators = [...rows].map(r => ({
      indicator: r.querySelector('[data-ps-ind-name]')?.value || '',
      baseline: r.querySelector('[data-ps-ind-base]')?.value || '',
      target: r.querySelector('[data-ps-ind-target]')?.value || '',
      mov: r.querySelector('[data-ps-ind-mov]')?.value || '',
      assumption: r.querySelector('[data-ps-ind-ass]')?.value || ''
    }));
  }
  const ma = document.getElementById('psM_activities');
  if (ma) m.activities = ma.value;
  const ml = document.getElementById('psM_logframe');
  if (ml) m.logframe = ml.value;
  // budget lines
  const bl = [];
  document.querySelectorAll('[data-ps-budget]').forEach(r => {
    bl.push({
      id: r.dataset.psBudget,
      category: r.querySelector('[data-ps-bcat]')?.value || 'Direct costs',
      name: r.querySelector('[data-ps-bname]')?.value || '',
      qty: Number(r.querySelector('[data-ps-bqty]')?.value) || 0,
      unit: Number(r.querySelector('[data-ps-bunit]')?.value) || 0,
      currency: r.querySelector('[data-ps-bcur]')?.value || 'USD'
    });
  });
  s.budgetLines = bl;
  const bcur = document.getElementById('psB_currency');
  if (bcur) s.currency = bcur.value;
  // qa
  const qn = document.getElementById('psQ_notes');
  if (qn) s.qa.notes = qn.value;
  // sync flat + org
  s.organization = s.organization || {};
  // keep org profile in sync with project? no
  orgSyncFlatFields(s);
  s.orgProfile = orgProfileText(s);
  psSaveState();
}

function psRender() {
  const target = document.querySelector('#page-studio');
  if (!target) return;
  const s = psState();
  const org = s.organization || {};
  target.innerHTML = `
    ${pageHead('WRITING STUDIO', 'Proposal writer', 'Develop donor-specific applications through six guided workspaces. Rule-based browser tools only — no AI model is connected. Imported content is source material, not proof of eligibility.', `<button class="btn btn-secondary" id="psExportWord">↓ Word</button><button class="btn btn-secondary" id="psExportPdf">↓ PDF</button><button class="btn btn-primary" id="psSave">Save workspace</button>`)}
    <div class="proposal-shell">
      <div class="proposal-top">
        <div class="proposal-progress" role="tablist">
          ${PS_WORKSPACES.map(w => `<button class="proposal-step ${w.id===psActive?'active':''} ${psIsDone(w.id)?'done':''}" data-ps-tab="${w.id}"><span class="num">${PS_WORKSPACES.indexOf(w)+1}</span>${w.short}</button>`).join('')}
        </div>
        <span class="connection-tag">Local workspace</span>
      </div>
      <div id="psWorkspaceHost"></div>
    </div>`;
  psRenderWorkspace();
  // wire tabs
  target.querySelectorAll('[data-ps-tab]').forEach(b => b.addEventListener('click', () => { psCollect(); psActive = b.dataset.psTab; psRender(); }));
  target.querySelector('#psSave')?.addEventListener('click', () => { psCollect(); toast('Proposal workspace saved in this browser.'); });
  target.querySelector('#psExportWord')?.addEventListener('click', () => { psCollect(); psExportWord(); });
  target.querySelector('#psExportPdf')?.addEventListener('click', () => { psCollect(); psExportPdf(); });
}

function psIsDone(id) {
  const s = psState();
  if (id === 'grant') return !!(s.grant?.donor || s.grant?.callTitle);
  if (id === 'eligibility') return (s.eligibility?.checks||[]).length > 0;
  if (id === 'structure') return (s.structure||[]).length > 0;
  if (id === 'development') return (s.structure||[]).some(x => x.answer && x.answer.trim());
  if (id === 'budget') return (s.budgetLines||[]).length > 0 || !!(s.meal?.indicators||[]).length;
  if (id === 'review') return true;
  return false;
}

function psRenderWorkspace() {
  const host = document.getElementById('psWorkspaceHost');
  if (!host) return;
  const s = psState();
  const org = s.organization || {};
  if (psActive === 'grant') host.innerHTML = psGrantHTML(s, org);
  else if (psActive === 'eligibility') host.innerHTML = psEligibilityHTML(s, org);
  else if (psActive === 'structure') host.innerHTML = psStructureHTML(s, org);
  else if (psActive === 'development') host.innerHTML = psDevelopmentHTML(s, org);
  else if (psActive === 'budget') host.innerHTML = psBudgetHTML(s, org);
  else if (psActive === 'review') host.innerHTML = psReviewHTML(s, org);
  psWireWorkspace();
}

function psField(id, label, value, type, full, placeholder) {
  const cls = full ? 'proposal-field full' : 'proposal-field';
  if (type === 'textarea') {
    return `<div class="${cls}"><label for="${id}">${escapeHTML(label)}</label><textarea id="${id}" placeholder="${escapeHTML(placeholder||'')}">${escapeHTML(value||'')}</textarea></div>`;
  }
  return `<div class="${cls}"><label for="${id}">${escapeHTML(label)}</label><input id="${id}" type="${type||'text'}" value="${escapeHTML(value||'')}" placeholder="${escapeHTML(placeholder||'')}"></div>`;
}

// 1. Grant Information
function psGrantHTML(s, org) {
  const g = s.grant || {};
  return `
  <div class="proposal-card">
    <h3>Grant Information</h3>
    <p>Record the donor call from its official source. Import a donor webpage, RFP PDF, guidelines or template to extract sections and questions.</p>
    <div class="proposal-grid">
      ${psField('psG_donor','Donor / funding agency',g.donor,'text',false,'Donor name')}
      ${psField('psG_callTitle','Call / programme title',g.callTitle,'text',false,'Exact title from the call')}
      ${psField('psG_url','Official call URL',g.url,'url',true,'https://donor.org/call')}
      ${psField('psG_deadline','Application deadline (as published)',g.deadline,'text',false,'Date and timezone')}
      ${psField('psG_country','Eligible geography',g.country,'text',false,'Eligible countries / locations')}
      ${psField('psG_amount','Grant amount / ceiling',g.amount,'text',false,'Currency and amount / range')}
      ${psField('psG_duration','Project duration',g.duration,'text',false,'Months / years')}
    </div>
    ${psField('psG_priorities','Donor priorities, objectives and eligibility notes',g.priorities,'textarea',true,'Paste or summarize requirements, retaining exact wording and source references')}
    <div class="proposal-card" style="margin-top:10px">
      <h3>Intelligent import</h3>
      <p>Import donor text from a webpage URL, RFP/guidelines (PDF/DOCX/XLSX/TXT) or a donor template. Extraction is rule-based; verify every item.</p>
      <div class="proposal-grid">
        <div class="proposal-field full">
          <label>Donor webpage URL</label>
          <div style="display:flex;gap:6px">
            <input id="psImportUrl" type="url" placeholder="https://donor.org/call-for-proposals" style="flex:1">
            <button class="btn btn-primary btn-small" id="psImportWebsite">Read website</button>
          </div>
        </div>
        <div class="proposal-field full">
          <label>Import donor grant application template (PDF / DOCX / XLSX / TXT / MD / CSV)</label>
          <input type="file" id="psImportFile" accept=".pdf,.docx,.xlsx,.txt,.md,.csv">
        </div>
        <div class="proposal-field full">
          <label>Import donor grant guidance (PDF / DOCX / XLSX / TXT / MD / CSV)</label>
          <div style="display:flex;gap:6px">
            <input type="file" id="psImportGuidance" accept=".pdf,.docx,.xlsx,.txt,.md,.csv" style="flex:1">
            <button class="btn btn-secondary btn-small" id="psImportGuidanceBtn">Import guidance</button>
          </div>
        </div>
      </div>
      <div id="psImportReport" class="proposal-report">${escapeHTML(s.extractionReport||'No import run yet. Imported content is treated as source material, not proof of eligibility.')}</div>
    </div>
    ${psField('psG_sourceText','Imported donor text / guidelines',g.sourceText,'textarea',true,'Pasted or extracted donor text')}
  </div>`;
}

// 2. Eligibility
function psEligibilityHTML(s, org) {
  const checks = psComputeEligibility(s, org);
  s.eligibility.checks = checks;
  const score = checks.length ? Math.round(checks.filter(c=>c.status==='pass').length / checks.length * 100) : 0;
  return `
  <div class="proposal-card">
    <h3>Eligibility & Compliance</h3>
    <p>Automated screening only. These checks compare the organization profile and grant information; they are not a donor eligibility determination or compliance certification.</p>
    <div class="proposal-report">
      <strong>Screening score: ${score}% (${checks.filter(c=>c.status==='pass').length} of ${checks.length} items pass)</strong>
      <div class="proposal-note">Verify every item against the official call and donor rules before submission.</div>
    </div>
    <table class="proposal-table" style="margin-top:10px">
      <thead><tr><th>Check</th><th>Status</th><th>Evidence / note</th></tr></thead>
      <tbody>
        ${checks.map(c => `<tr><td>${escapeHTML(c.label)}</td><td><span class="proposal-badge ${c.status==='pass'?'badge-pass':c.status==='fail'?'badge-fail':'badge-warn'}">${c.status==='pass'?'Pass':c.status==='fail'?'Fail':'Review'}</span></td><td>${escapeHTML(c.evidence||'')}${c.note?`<div class="proposal-note">${escapeHTML(c.note)}</div>`:''}</td></tr>`).join('')}
      </tbody>
    </table>
    <div style="margin-top:12px">
      ${psField('psE_notes','Reviewer notes / unresolved eligibility items',s.eligibility.notes,'textarea',true,'Record missing evidence, donor clarifications, assumptions and required approvals')}
    </div>
    <div class="proposal-actions">
      <button class="btn btn-secondary" id="psRunEligibility">Refresh screening</button>
    </div>
  </div>`;
}

function psComputeEligibility(s, org) {
  const grant = s.grant || {};
  const checks = [];
  // legal registration
  checks.push({
    label: 'Legal registration status',
    status: org.legallyRegistered === 'Yes' ? 'pass' : (org.legallyRegistered ? 'warn' : 'warn'),
    evidence: org.legallyRegistered || 'Not stated in profile',
    note: 'Donors usually require legal registration; confirm the exact requirement and any registration number.'
  });
  // country fit
  const orgCountries = String(org.countriesAndRegionsOfOperation || '').toLowerCase();
  const grantCountry = String(grant.country || '').toLowerCase();
  let cStatus = 'warn';
  let cEvidence = 'Not enough information to compare.';
  if (grantCountry && orgCountries) {
    const first = grantCountry.split(/[;,]/)[0].trim();
    cStatus = orgCountries.includes(first) ? 'pass' : 'warn';
    cEvidence = cStatus === 'pass' ? `Profile lists work in ${first}.` : `Profile does not clearly list ${first}.`;
  } else if (grantCountry) {
    cEvidence = 'Organization operating countries not recorded.';
  } else {
    cEvidence = 'Eligible geography not recorded for the call.';
  }
  checks.push({ label: 'Geographic eligibility', status: cStatus, evidence: cEvidence, note: 'Verify country coverage, sub-national rules and any localization requirements.' });
  // sector fit
  const orgSectors = String(org.sectors || '').toLowerCase();
  const grantText = String(grant.priorities || '' + ' ' + grant.sourceText || '').toLowerCase();
  let sStatus = 'warn';
  let sEvidence = 'Not enough information to compare.';
  if (orgSectors && grantText) {
    const matched = orgSectors.split(/[,;]/).map(x=>x.trim()).filter(x=>x && grantText.includes(x));
    sStatus = matched.length ? 'pass' : 'warn';
    sEvidence = matched.length ? `Matched sectors: ${matched.join(', ')}.` : 'No profile sectors found in the donor text.';
  }
  checks.push({ label: 'Sector / thematic fit', status: sStatus, evidence: sEvidence, note: 'Confirm donor priorities and any excluded sectors.' });
  // budget absorption
  const smallest = Number(org.smallestGrantWorthApplyingFor) || 0;
  const largest = Number(org.largestGrantWeCouldAbsorb) || 0;
  checks.push({
    label: 'Grant size absorption',
    status: (smallest || largest) ? 'pass' : 'warn',
    evidence: (smallest || largest) ? `Profile absorption window: ${smallest} – ${largest}.` : 'Absorption window not set in profile.',
    note: 'Compare the requested amount with the donor ceiling and your absorption capacity.'
  });
  // policies
  const policies = Array.isArray(org.policies) ? org.policies.filter(r=>r && Object.values(r).some(v=>String(v||'').trim())).length : 0;
  checks.push({
    label: 'Safeguarding and policy readiness',
    status: policies > 0 ? 'pass' : 'warn',
    evidence: `${policies} polic${policies===1?'y':'ies'} recorded in profile.`,
    note: 'Donors may require safeguarding, anti-fraud, procurement and data-protection policies.'
  });
  // audit
  checks.push({
    label: 'Audit and fiduciary readiness',
    status: org.audit ? 'pass' : 'warn',
    evidence: org.audit || 'Audit status not stated.',
    note: 'Confirm audit requirements, currency and financial reporting expectations.'
  });
  // consortium
  checks.push({
    label: 'Consortium / partnership stance',
    status: org.openToWorkingInConsortium ? 'pass' : 'warn',
    evidence: org.openToWorkingInConsortium || 'Not stated.',
    note: 'Confirm lead/partner roles and any required partnerships.'
  });
  // deadline verified
  checks.push({
    label: 'Deadline and timezone verified',
    status: (s.grant?.deadline) ? 'pass' : 'warn',
    evidence: s.grant?.deadline || 'Not recorded.',
    note: 'Deadlines must be verified against the official call.'
  });
  // source URL
  checks.push({
    label: 'Official source URL recorded',
    status: (s.grant?.url) ? 'pass' : 'warn',
    evidence: s.grant?.url || 'Not recorded.',
    note: 'Keep the official call link and date checked.'
  });
  s.eligibility.checks = checks;
  return checks;
}

// 3. Structure
function psStructureHTML(s, org) {
  const items = s.structure || [];
  return `
  <div class="proposal-card">
    <h3>Application Structure</h3>
    <p>Reproduce the donor's sections, questions, limits and attachments here. Each item is independently editable. Extract from imported text or add manually.</p>
    <div class="proposal-actions">
      <button class="btn btn-secondary" id="psExtractStructure">Extract from imported text</button>
      <button class="btn btn-secondary" id="psAddStructure">＋ Add question</button>
    </div>
    <div id="psStructureList" style="margin-top:12px">
      ${items.length ? items.map((it, i) => psStructureItemHTML(it, i)).join('') : '<div class="empty-state">No structure items yet. Import donor text or add questions manually.</div>'}
    </div>
  </div>`;
}

function psStructureItemHTML(it, i) {
  return `
  <div class="proposal-item" data-ps-structure="${escapeHTML(it.id)}">
    <div class="proposal-item-head">
      <strong>Item ${i+1}</strong>
      <button class="text-link" data-ps-remove-structure="${escapeHTML(it.id)}">Remove</button>
    </div>
    <div class="proposal-grid">
      <div class="proposal-field"><label>Section</label><input data-ps-sec value="${escapeHTML(it.section||'')}"></div>
      <div class="proposal-field"><label>Character / word limit</label><input data-ps-limit value="${escapeHTML(it.limit||'')}" placeholder="e.g. 500 characters"></div>
      <div class="proposal-field"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-ps-req ${it.required?'checked':''}> Required</label></div>
      <div class="proposal-field"><label style="display:flex;align-items:center;gap:6px"><input type="checkbox" data-ps-att ${it.attachment?'checked':''}> Attachment required</label></div>
    </div>
    <div class="proposal-field full" style="margin-top:8px"><label>Exact donor question / instruction</label><textarea data-ps-q>${escapeHTML(it.question||'')}</textarea></div>
    <div class="proposal-field full" style="margin-top:8px"><label>Draft answer</label><textarea data-ps-ans>${escapeHTML(it.answer||'')}</textarea></div>
    <div class="proposal-field full" style="margin-top:8px"><label>Notes / evidence</label><textarea data-ps-notes rows="2">${escapeHTML(it.notes||'')}</textarea></div>
  </div>`;
}

function psExtractStructureFromText(text) {
  const lines = String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const items = [];
  let section = 'Application form';
  for (const line of lines) {
    if (/^#{1,6}\s/.test(line) || /^(section|part)\s+[\w.-]+/i.test(line)) { section = line.replace(/^#+\s*/,''); continue; }
    const clean = line.replace(/^[-*•\d.)\s]+/,'').trim();
    if (clean.length < 12) continue;
    const isQ = /[?？]$/.test(clean) || /^(please |describe |explain |provide |indicate |outline |list |how |what |why |when |where |who |state |give |attach |upload)/i.test(clean);
    if (!isQ) continue;
    const limit = (line.match(/(?:max(?:imum)?|limit|no more than)\s*(\d+)\s*(?:characters|chars|words)/i)||[])[1] || '';
    const required = /required|mandatory|must/i.test(line);
    const attachment = /attach|upload|annex|appendix/i.test(line);
    items.push({ id: psUid('q'), section, question: clean, limit, required, attachment, answer: '', notes: '' });
  }
  return items;
}

// 4. Development
function psDevelopmentHTML(s, org) {
  const items = s.structure || [];
  return `
  <div class="proposal-card">
    <h3>Proposal Development</h3>
    <p>Draft answers against the organization profile, grant information and project inputs. Use the section actions to generate, rewrite, expand, shorten, proofread or check consistency.</p>
    <div class="proposal-card">
      <h3>Project inputs</h3>
      <div class="proposal-grid">
        ${psField('psP_title','Project title',s.project?.title,'text',false,'Project title')}
        ${psField('psP_country','Country / location',s.project?.country,'text',false,'Country and locations')}
        ${psField('psP_sector','Primary sector',s.project?.sector,'text',false,'Sector')}
        ${psField('psP_target','Target groups',s.project?.target,'textarea',true,'Target groups and disaggregation')}
        ${psField('psP_problem','Problem statement and evidence',s.project?.problem,'textarea',true,'Problem, causes, evidence')}
        ${psField('psP_objective','Specific objective',s.project?.objective,'textarea',true,'Specific objective')}
        ${psField('psP_activities','Key outputs and activities',s.project?.activities,'textarea',true,'Outputs and activities')}
        ${psField('psP_summary','Short project summary',s.project?.summary,'textarea',true,'Summary')}
      </div>
    </div>
    <div id="psDevList" style="margin-top:12px">
      ${items.length ? items.map((it,i) => `
        <div class="proposal-item" data-ps-dev="${escapeHTML(it.id)}">
          <div class="proposal-item-head">
            <strong>${i+1}. ${escapeHTML(it.section||'Application')}</strong>
            <span class="proposal-badge badge-info">${escapeHTML(it.limit||'no limit')}</span>
          </div>
          <div class="proposal-note" style="margin-bottom:6px">${escapeHTML(it.question||'')}</div>
          <textarea data-ps-dev-ans style="width:100%;min-height:120px;border:1px solid #d8e2ee;border-radius:8px;padding:8px">${escapeHTML(it.answer||'')}</textarea>
          <div class="proposal-transforms">
            <button data-ps-gen="${escapeHTML(it.id)}">Generate</button>
            <button data-ps-rewrite="${escapeHTML(it.id)}">Rewrite</button>
            <button data-ps-expand="${escapeHTML(it.id)}">Expand</button>
            <button data-ps-shorten="${escapeHTML(it.id)}">Shorten</button>
            <button data-ps-proof="${escapeHTML(it.id)}">Proofread</button>
            <button data-ps-cons="${escapeHTML(it.id)}">Consistency</button>
          </div>
          <div class="proposal-report" data-ps-dev-report style="margin-top:8px;display:none"></div>
        </div>`).join('') : '<div class="empty-state">Add structure items first.</div>'}
    </div>
  </div>`;
}

function psGenerateAnswer(it, s) {
  const org = s.organization || {};
  const p = s.project || {};
  const g = s.grant || {};
  const q = (it.question||'').toLowerCase();
  const parts = [];
  if (/problem|context|need|challenge|background/i.test(q)) {
    parts.push(p.problem || org.mission || 'The target communities face [describe the problem with evidence].');
    parts.push('This intervention responds to the priorities described in the call: ' + (g.priorities || '[donor priorities]') + '.');
  } else if (/objective|goal/i.test(q)) {
    parts.push(p.objective || 'The overall objective is to [state the intended change]. Specific objectives: ...');
  } else if (/target|beneficiar/i.test(q)) {
    parts.push(p.target || 'Target groups: ' + (org.populationsServed || org.beneficiaries || '[target groups and disaggregation]') + '.');
  } else if (/activit|output|approach|method/i.test(q)) {
    parts.push(p.activities || 'Key outputs and activities: [describe deliverables, sequencing and responsible actors].');
  } else if (/monitor|evaluat|indicator|meal|m&e/i.test(q)) {
    parts.push('Monitoring and evaluation will track SMART indicators with baselines, targets, means of verification and data quality assurance, as set out in the MEAL plan.');
  } else if (/budget|cost|value for money/i.test(q)) {
    parts.push('The budget is built on unit costs, quantities and transparent calculations; see the Budget & MEAL workspace.');
  } else if (/sustainab|exit/i.test(q)) {
    parts.push('Sustainability and exit will be secured through institutional ownership, capacity building and handover arrangements.');
  } else if (/risk|safeguard/i.test(q)) {
    parts.push('Risks will be managed through the risk register, including contextual, operational, fiduciary and safeguarding controls.');
  } else {
    parts.push(p.summary || '[Draft an evidence-based answer citing organizational experience and donor priorities.]');
  }
  parts.push('');
  parts.push('Evidence: ' + (org.organizationName || 'the organization') + ' has experience in ' + (org.sectors || 'the relevant sectors') + ' across ' + (org.countriesAndRegionsOfOperation || 'the target geography') + '.');
  parts.push('[Review and verify against the official call before submission. No AI model is connected.]');
  return parts.join('\n\n');
}

function psTransform(it, s, mode) {
  const ans = it.answer || '';
  if (mode === 'rewrite') return ans.split('\n').map(l=>l.trim()).filter(Boolean).join('\n');
  if (mode === 'expand') return ans + '\n\nAdditional detail: ' + (s.project?.problem || s.grant?.priorities || '[add verified evidence]') + '\n\n[Expanded from available project and donor information.]';
  if (mode === 'shorten') {
    const limit = parseInt(it.limit) || 0;
    if (limit > 0 && ans.length > limit) return ans.slice(0, limit).trim() + '…';
    return ans.split(/\s+/).slice(0, 80).join(' ');
  }
  if (mode === 'proofread') {
    return ans.replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/([.!?])\s*([a-z])/g,(m,a,b)=>a+' '+b.toUpperCase()).trim();
  }
  return ans;
}

function psConsistency(it, s) {
  const ans = it.answer || '';
  const issues = [];
  const org = s.organization || {};
  if (/(\d{4})/.test(ans)) {
    // check years mentioned exist in org? just note
  }
  if (ans.length === 0) issues.push('Answer is empty.');
  if (it.limit) {
    const n = parseInt(it.limit);
    if (n && ans.length > n) issues.push(`Answer exceeds stated limit (${ans.length} > ${n}).`);
  }
  if (!/evidence|experience|profile/i.test(ans)) issues.push('Answer does not reference organizational evidence.');
  if (issues.length === 0) issues.push('No obvious consistency issues found. Still verify facts and figures manually.');
  return issues.join(' ');
}

// 5. Budget & MEAL
function psBudgetHTML(s, org) {
  const lines = s.budgetLines || [];
  const currency = s.currency || 'USD';
  const total = lines.reduce((a,l)=>a+(l.qty||0)*(l.unit||0),0);
  const indicators = s.meal?.indicators || [];
  return `
  <div class="proposal-card">
    <h3>Budget & MEAL</h3>
    <p>Interconnected modules: logframe, indicators, activity-based budget, narrative. All calculations are deterministic.</p>
    <div class="proposal-card">
      <h3>Results framework (MEAL)</h3>
      ${psField('psM_outcome','Overall objective / outcome',s.meal?.outcome,'textarea',true,'Describe the intended change')}
      ${psField('psM_logframe','Logframe (outputs, activities, indicators)',s.meal?.logframe,'textarea',true,'Output 1: ...\nActivity 1.1: ...\nIndicator: ... | Baseline: ... | Target: ... | MOV: ...')}
      <h4 style="margin:10px 0 6px;font:600 13px Manrope">Indicator table</h4>
      <table class="proposal-table">
        <thead><tr><th>Indicator</th><th>Baseline</th><th>Target</th><th>Means of verification</th><th>Assumption</th><th></th></tr></thead>
        <tbody id="psIndBody">
          ${indicators.length ? indicators.map((ind,i)=>psIndRowHTML(ind,i)).join('') : psIndRowHTML({},0)}
        </tbody>
      </table>
      <div class="proposal-actions"><button class="btn btn-secondary btn-small" id="psAddInd">＋ Add indicator</button></div>
      ${psField('psM_activities','Activities / delivery plan',s.meal?.activities,'textarea',true,'Activities linked to budget lines')}
    </div>
    <div class="proposal-card">
      <h3>Activity-based budget</h3>
      <div class="proposal-grid">
        ${psField('psB_currency','Currency',currency,'text',false,'USD')}
      </div>
      <table class="proposal-table" style="margin-top:8px">
        <thead><tr><th>Category</th><th>Budget line</th><th>Qty</th><th>Unit cost</th><th>Currency</th><th>Total</th><th></th></tr></thead>
        <tbody id="psBudgetBody">
          ${lines.length ? lines.map((l,i)=>psBudgetRowHTML(l)).join('') : psBudgetRowHTML({id:psUid('b'),category:'Direct costs',name:'',qty:1,unit:0,currency:currency})}
        </tbody>
      </table>
      <div class="proposal-actions">
        <button class="btn btn-secondary btn-small" id="psAddBudget">＋ Add budget line</button>
        <strong id="psBudgetTotal">Total: ${currency} ${total.toFixed(2)}</strong>
      </div>
      <div class="proposal-report" style="margin-top:8px">
        <strong>Budget consistency checks</strong>
        <div>${psBudgetChecks(s, total).join('<br>')}</div>
      </div>
    </div>
    <div class="proposal-card">
      <h3>Budget narrative (auto-generated)</h3>
      <div class="proposal-report" id="psBudgetNarrative">${escapeHTML(psBudgetNarrative(s, lines))}</div>
    </div>
  </div>`;
}

function psIndRowHTML(ind, i) {
  return `<tr data-ps-ind>
    <td><input data-ps-ind-name value="${escapeHTML(ind.indicator||'')}" placeholder="Indicator"></td>
    <td><input data-ps-ind-base value="${escapeHTML(ind.baseline||'')}" placeholder="Baseline"></td>
    <td><input data-ps-ind-target value="${escapeHTML(ind.target||'')}" placeholder="Target"></td>
    <td><input data-ps-ind-mov value="${escapeHTML(ind.mov||'')}" placeholder="Means of verification"></td>
    <td><input data-ps-ind-ass value="${escapeHTML(ind.assumption||'')}" placeholder="Assumption"></td>
    <td><button class="text-link" data-ps-remove-ind>×</button></td>
  </tr>`;
}

function psBudgetRowHTML(l) {
  return `<tr data-ps-budget="${escapeHTML(l.id)}">
    <td><input data-ps-bcat value="${escapeHTML(l.category||'Direct costs')}" placeholder="Category"></td>
    <td><input data-ps-bname value="${escapeHTML(l.name||'')}" placeholder="Budget line"></td>
    <td><input data-ps-bqty type="number" min="0" step="any" value="${escapeHTML(l.qty??1)}"></td>
    <td><input data-ps-bunit type="number" min="0" step="any" value="${escapeHTML(l.unit??0)}"></td>
    <td><input data-ps-bcur value="${escapeHTML(l.currency||'USD')}"></td>
    <td><strong data-ps-btotal>${((l.qty||0)*(l.unit||0)).toFixed(2)}</strong></td>
    <td><button class="text-link" data-ps-remove-budget>×</button></td>
  </tr>`;
}

function psBudgetChecks(s, total) {
  const out = [];
  const grant = s.grant || {};
  const amount = parseFloat(String(grant.amount||'').replace(/[^0-9.]/g,''));
  if (amount && total > amount) out.push('⚠ Budget total exceeds the recorded grant ceiling.');
  else if (amount) out.push('✓ Budget total is within the recorded grant ceiling (verify currency).');
  const currencies = [...new Set((s.budgetLines||[]).map(l=>l.currency))];
  if (currencies.length > 1) out.push('⚠ Multiple currencies in budget lines — confirm consistency.');
  else out.push('✓ Single currency across budget lines.');
  if ((s.budgetLines||[]).length === 0) out.push('⚠ No budget lines entered.');
  else out.push('✓ ' + (s.budgetLines||[]).length + ' budget line(s) entered.');
  const indicators = s.meal?.indicators||[];
  if (indicators.length === 0) out.push('⚠ No MEAL indicators defined.');
  else out.push('✓ ' + indicators.length + ' indicator(s) defined.');
  return out;
}

function psBudgetNarrative(s, lines) {
  if (!lines.length) return 'Add budget lines to generate a narrative.';
  const byCat = {};
  lines.forEach(l => { const c = l.category||'Direct costs'; byCat[c] = byCat[c] || []; byCat[c].push(l); });
  const parts = [];
  Object.entries(byCat).forEach(([cat, ls]) => {
    const t = ls.reduce((a,l)=>a+(l.qty||0)*(l.unit||0),0);
    const cur = ls[0]?.currency || 'USD';
    parts.push(`${cat}: ${ls.map(l=>`${l.name} (${l.qty} × ${l.unit})`).join('; ')}. Subtotal: ${cur} ${t.toFixed(2)}.`);
  });
  const total = lines.reduce((a,l)=>a+(l.qty||0)*(l.unit||0),0);
  const cur = lines[0]?.currency || 'USD';
  parts.push(`Total indicative budget: ${cur} ${total.toFixed(2)}.`);
  parts.push('All figures are calculated from the quantities and unit costs entered; verify against donor cost rules and eligible cost categories.');
  return parts.join('\n\n');
}

// 6. Review & Export
function psReviewHTML(s, org) {
  const checks = psQA(s);
  s.qa.checks = checks;
  const n = checks.filter(c=>c.done).length;
  return `
  <div class="proposal-card">
    <h3>Review & Export</h3>
    <p>Quality assurance before submission. Checks are completeness/consistency checks, not a substantive technical review or compliance certification.</p>
    <div class="proposal-report">
      <strong>${n} of ${checks.length} checks passed.</strong>
    </div>
    <div style="margin-top:10px">
      ${checks.map(c => `<label class="proposal-check" style="display:flex;align-items:center;gap:8px;margin:6px 0"><input type="checkbox" ${c.done?'checked':''} disabled><span>${escapeHTML(c.label)}</span><span class="proposal-badge ${c.done?'badge-pass':'badge-warn'}">${c.done?'OK':'Pending'}</span></label>`).join('')}
    </div>
    ${psField('psQ_notes','Reviewer notes / unresolved issues',s.qa.notes,'textarea',true,'Record missing evidence, donor clarifications, assumptions and required approvals')}
    <div class="proposal-actions">
      <button class="btn btn-secondary" id="psRunQA">Refresh checks</button>
      <button class="btn btn-primary" id="psBuildDraft">Generate application draft</button>
    </div>
    <div id="psFinalOutput" class="proposal-report" style="margin-top:12px">${s.finalDraft ? escapeHTML(s.finalDraft).slice(0,2000) : 'Your assembled application draft will appear here.'}</div>
  </div>`;
}

function psQA(s) {
  const checks = [];
  const g = s.grant || {};
  const org = s.organization || {};
  checks.push({ label: 'Organization legal identity recorded', done: !!(org.organizationName && org.legallyRegistered) });
  checks.push({ label: 'Official donor call URL recorded', done: !!g.url });
  checks.push({ label: 'Deadline and timezone verified', done: !!g.deadline });
  checks.push({ label: 'Geographic eligibility reviewed', done: !!g.country });
  checks.push({ label: 'Donor requirements imported or recorded', done: !!(g.sourceText || g.priorities) });
  checks.push({ label: 'Application structure defined', done: (s.structure||[]).length > 0 });
  checks.push({ label: 'Draft answers completed', done: (s.structure||[]).length > 0 && (s.structure||[]).every(q => q.answer && q.answer.trim()) });
  checks.push({ label: 'Results framework developed', done: !!(s.meal?.outcome || s.meal?.logframe) });
  checks.push({ label: 'MEAL indicators defined', done: (s.meal?.indicators||[]).length > 0 });
  checks.push({ label: 'Budget lines entered', done: (s.budgetLines||[]).length > 0 });
  checks.push({ label: 'Policies and safeguarding evidence recorded', done: Array.isArray(org.policies) && org.policies.some(r=>r && Object.values(r).some(v=>String(v||'').trim())) });
  checks.push({ label: 'Budget currency consistent', done: new Set((s.budgetLines||[]).map(l=>l.currency)).size <= 1 });
  s.qa.checks = checks;
  return checks;
}

function psBuildDraft(s) {
  const g = s.grant || {};
  const org = s.organization || {};
  const p = s.project || {};
  const lines = [];
  lines.push(`# ${p.title || g.callTitle || 'Grant application'}`);
  lines.push('');
  lines.push('## Donor and call details');
  lines.push(`- Donor: ${g.donor || 'Not specified'}`);
  lines.push(`- Call: ${g.callTitle || 'Not specified'}`);
  lines.push(`- Official source: ${g.url || 'Not provided'}`);
  lines.push(`- Deadline: ${g.deadline || 'Not verified'}`);
  lines.push(`- Geography: ${g.country || 'Not specified'}`);
  lines.push(`- Amount / ceiling: ${g.amount || 'Not specified'}`);
  lines.push(`- Duration: ${g.duration || 'Not specified'}`);
  lines.push('');
  lines.push('## Organization profile');
  lines.push(orgProfileText(s) || '[Organization profile required]');
  lines.push('');
  lines.push('## Donor priorities and requirements');
  lines.push(g.priorities || '[Insert verified donor priorities]');
  lines.push('');
  lines.push('## Application questions and answers');
  const qs = s.structure || [];
  if (qs.length) qs.forEach((q, i) => {
    lines.push(`### ${i+1}. ${q.section || 'Application'}`);
    lines.push(`**${q.question || '[Question to be confirmed]'}**`);
    lines.push('');
    lines.push(q.answer || '[Draft answer required]');
    lines.push('');
  }); else lines.push('[Import or add the donor application questions]');
  lines.push('## Results framework (MEAL)');
  lines.push(s.meal?.outcome || '');
  lines.push(s.meal?.logframe || '[Develop outputs, activities and SMART indicators]');
  if ((s.meal?.indicators||[]).length) {
    lines.push('');
    lines.push('| Indicator | Baseline | Target | Means of verification | Assumption |');
    lines.push('|---|---|---|---|---|');
    (s.meal.indicators).forEach(ind => lines.push(`| ${ind.indicator} | ${ind.baseline} | ${ind.target} | ${ind.mov} | ${ind.assumption} |`));
  }
  lines.push('');
  lines.push('## Indicative budget');
  const bl = s.budgetLines || [];
  bl.forEach(l => lines.push(`- ${l.category} — ${l.name}: ${l.qty} × ${l.unit} ${l.currency} = ${(l.qty*l.unit).toFixed(2)} ${l.currency}`));
  const total = bl.reduce((a,l)=>a+(l.qty||0)*(l.unit||0),0);
  const cur = bl[0]?.currency || s.currency || 'USD';
  lines.push(`**Indicative total:** ${cur} ${total.toFixed(2)}`);
  lines.push('');
  lines.push('## Budget narrative');
  lines.push(psBudgetNarrative(s, bl));
  lines.push('');
  lines.push('## Reviewer notes');
  lines.push(s.qa?.notes || 'None recorded');
  lines.push('');
  lines.push('---');
  lines.push('**Status:** Working draft only. Validate every answer, source, eligibility claim, indicator, calculation and donor template before submission. No AI model is connected; drafts are assembled from the organization profile, imported donor text and your project inputs.');
  return lines.join('\n');
}

// Wire events for current workspace
function psWireWorkspace() {
  const s = psState();
  // grant import
  const btnWeb = document.getElementById('psImportWebsite');
  if (btnWeb) btnWeb.addEventListener('click', psImportWebsite);
  const fileInput = document.getElementById('psImportFile');
  if (fileInput) fileInput.addEventListener('change', async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    await psImportFile(f);
  });
  const guidanceInput = document.getElementById('psImportGuidance');
  const guidanceBtn = document.getElementById('psImportGuidanceBtn');
  const runGuidanceImport = async () => {
    const f = guidanceInput?.files?.[0];
    if (guidanceInput) guidanceInput.value = '';
    if (!f) { toast('Choose a donor grant guidance file first.'); return; }
    await psImportFile(f);
  };
  if (guidanceInput) guidanceInput.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    await psImportFile(f);
    if (guidanceInput) guidanceInput.value = '';
  });
  if (guidanceBtn) guidanceBtn.addEventListener('click', runGuidanceImport);
  // structure
  const ex = document.getElementById('psExtractStructure');
  if (ex) ex.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    const text = s2.grant?.sourceText || '';
    const items = psExtractStructureFromText(text);
    if (!items.length) { toast('No question-like lines found in imported text.'); return; }
    s2.structure = [...(s2.structure||[]), ...items];
    psSaveState();
    psRenderWorkspace();
    toast(`${items.length} candidate items extracted; verify them.`);
  });
  const addS = document.getElementById('psAddStructure');
  if (addS) addS.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    s2.structure = s2.structure || [];
    s2.structure.push({ id: psUid('q'), section: 'Application form', question: '', limit: '', required: false, attachment: false, answer: '', notes: '' });
    psSaveState();
    psRenderWorkspace();
  });
  document.querySelectorAll('[data-ps-remove-structure]').forEach(b => b.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    s2.structure = (s2.structure||[]).filter(x => x.id !== b.dataset.psRemoveStructure);
    psSaveState();
    psRenderWorkspace();
  }));

  // eligibility
  const runE = document.getElementById('psRunEligibility');
  if (runE) runE.addEventListener('click', () => { psCollect(); psRenderWorkspace(); toast('Eligibility screening refreshed.'); });

  // development transforms
  document.querySelectorAll('[data-ps-gen]').forEach(b => b.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    const it = (s2.structure||[]).find(x => x.id === b.dataset.psGen);
    if (!it) return;
    it.answer = psGenerateAnswer(it, s2);
    psSaveState();
    psRenderWorkspace();
    toast('Draft generated; review and verify.');
  }));
  document.querySelectorAll('[data-ps-rewrite]').forEach(b => b.addEventListener('click', () => {
    psCollect(); const s2=psState(); const it=(s2.structure||[]).find(x=>x.id===b.dataset.psRewrite); if(!it)return;
    it.answer = psTransform(it,s2,'rewrite'); psSaveState(); psRenderWorkspace();
  }));
  document.querySelectorAll('[data-ps-expand]').forEach(b => b.addEventListener('click', () => {
    psCollect(); const s2=psState(); const it=(s2.structure||[]).find(x=>x.id===b.dataset.psExpand); if(!it)return;
    it.answer = psTransform(it,s2,'expand'); psSaveState(); psRenderWorkspace();
  }));
  document.querySelectorAll('[data-ps-shorten]').forEach(b => b.addEventListener('click', () => {
    psCollect(); const s2=psState(); const it=(s2.structure||[]).find(x=>x.id===b.dataset.psShorten); if(!it)return;
    it.answer = psTransform(it,s2,'shorten'); psSaveState(); psRenderWorkspace();
  }));
  document.querySelectorAll('[data-ps-proof]').forEach(b => b.addEventListener('click', () => {
    psCollect(); const s2=psState(); const it=(s2.structure||[]).find(x=>x.id===b.dataset.psProof); if(!it)return;
    it.answer = psTransform(it,s2,'proofread'); psSaveState(); psRenderWorkspace();
  }));
  document.querySelectorAll('[data-ps-cons]').forEach(b => b.addEventListener('click', () => {
    psCollect(); const s2=psState(); const it=(s2.structure||[]).find(x=>x.id===b.dataset.psCons); if(!it)return;
    const r = psConsistency(it,s2);
    const rep = b.closest('.proposal-item')?.querySelector('[data-ps-dev-report]');
    if (rep) { rep.style.display='block'; rep.textContent = r; }
  }));
  // sync dev answers back to structure
  document.querySelectorAll('[data-ps-dev]').forEach(row => {
    const id = row.dataset.psDev;
    const ta = row.querySelector('[data-ps-dev-ans]');
    if (ta) ta.addEventListener('change', () => {
      const s2 = psState();
      const it = (s2.structure||[]).find(x=>x.id===id);
      if (it) { it.answer = ta.value; psSaveState(); }
    });
  });

  // budget
  const addB = document.getElementById('psAddBudget');
  if (addB) addB.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    s2.budgetLines = s2.budgetLines || [];
    const cur = document.getElementById('psB_currency')?.value || s2.currency || 'USD';
    s2.budgetLines.push({ id: psUid('b'), category: 'Direct costs', name: '', qty: 1, unit: 0, currency: cur });
    psSaveState();
    psRenderWorkspace();
  });
  document.querySelectorAll('[data-ps-remove-budget]').forEach(b => b.addEventListener('click', () => {
    psCollect();
    const row = b.closest('[data-ps-budget]');
    const id = row?.dataset.psBudget;
    const s2 = psState();
    s2.budgetLines = (s2.budgetLines||[]).filter(x=>x.id!==id);
    psSaveState();
    psRenderWorkspace();
  }));
  document.querySelectorAll('[data-ps-bqty],[data-ps-bunit]').forEach(inp => inp.addEventListener('input', () => {
    // update row total
    const row = inp.closest('[data-ps-budget]');
    if (!row) return;
    const q = Number(row.querySelector('[data-ps-bqty]')?.value)||0;
    const u = Number(row.querySelector('[data-ps-bunit]')?.value)||0;
    const t = row.querySelector('[data-ps-btotal]');
    if (t) t.textContent = (q*u).toFixed(2);
    // update grand total
    const total = [...document.querySelectorAll('[data-ps-budget]')].reduce((a,r)=>a+(Number(r.querySelector('[data-ps-bqty]')?.value)||0)*(Number(r.querySelector('[data-ps-bunit]')?.value)||0),0);
    const el = document.getElementById('psBudgetTotal');
    const cur = document.getElementById('psB_currency')?.value || 'USD';
    if (el) el.textContent = `Total: ${cur} ${total.toFixed(2)}`;
  }));
  const addI = document.getElementById('psAddInd');
  if (addI) addI.addEventListener('click', () => {
    psCollect();
    const tbody = document.getElementById('psIndBody');
    if (tbody) tbody.insertAdjacentHTML('beforeend', psIndRowHTML({},0));
  });
  document.querySelectorAll('[data-ps-remove-ind]').forEach(b => b.addEventListener('click', () => {
    b.closest('tr')?.remove();
  }));

  // review
  const runQ = document.getElementById('psRunQA');
  if (runQ) runQ.addEventListener('click', () => { psCollect(); psRenderWorkspace(); toast('QA checks refreshed.'); });
  const buildD = document.getElementById('psBuildDraft');
  if (buildD) buildD.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    s2.finalDraft = psBuildDraft(s2);
    psSaveState();
    const out = document.getElementById('psFinalOutput');
    if (out) out.textContent = s2.finalDraft.slice(0,2000);
    toast('Working application draft assembled.');
  });
  const dlMd = document.getElementById('psDownloadMd');
  if (dlMd) dlMd.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    if (!s2.finalDraft) { toast('Generate the application draft first.'); return; }
    downloadText('donor-application-draft.md', s2.finalDraft);
  });
  const saveP = document.getElementById('psSaveProject');
  if (saveP) saveP.addEventListener('click', () => {
    psCollect();
    const s2 = psState();
    if (!s2.finalDraft) { toast('Generate the application draft first.'); return; }
    const ps = getProjects();
    ps.unshift({ id: crypto.randomUUID?.()||String(Date.now()), title: s2.grant?.callTitle || s2.project?.title || 'Grant application', country: s2.project?.country || s2.grant?.country, sector: s2.project?.sector || 'Grant application', donor: s2.grant?.donor, updatedAt: new Date().toISOString(), draft: s2.finalDraft });
    setProjects(ps);
    toast('Application saved to My Projects in this browser.');
  });
}

async function psImportFile(file) {
  const statusEl = document.getElementById('psImportReport');
  try {
    orgAutofillBusy?.(true, `Reading ${file.name}…`);
  } catch(e){}
  try {
    const text = await orgReadDocument(file);
    if (!text || text.replace(/\s+/g,' ').trim().length < 20) throw new Error('No readable text found.');
    const s = psState();
    s.grant = s.grant || {};
    s.grant.sourceText = text;
    // extract structure candidates
    const items = psExtractStructureFromText(text);
    if (items.length) s.structure = [...(s.structure||[]), ...items];
    // eligibility-ish: extract donor/priorities? keep source text
    s.extractionReport = `Read ${file.name}: scanned text; detected ${items.length} candidate question-like items. Heuristic only — verify against the original.`;
    psSaveState();
    if (statusEl) statusEl.textContent = s.extractionReport;
    toast(`${items.length} candidate items extracted; verify them.`);
  } catch (err) {
    const msg = err?.message || 'The file could not be read.';
    if (statusEl) statusEl.textContent = msg;
    toast(msg);
  } finally {
    try { orgAutofillBusy?.(false); } catch(e){}
  }
}

async function psImportWebsite() {
  const urlInput = document.getElementById('psImportUrl');
  const url = (urlInput?.value || '').trim();
  const statusEl = document.getElementById('psImportReport');
  if (!url) { if (statusEl) statusEl.textContent = 'Add a donor webpage address first.'; return; }
  if (!/^https?:\/\//i.test(url)) { if (statusEl) statusEl.textContent = 'Use the full address including https://.'; return; }
  try {
    orgAutofillBusy?.(true, 'Reading the public website…');
    const response = await fetch(`/api/read-website?url=${encodeURIComponent(url)}`, { headers: { accept: 'application/json' } });
    const page = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(page.error || 'The website could not be read.');
    const html = page.html || '';
    const meta = orgPageMeta(html, page.url || url);
    const text = orgHtmlToText(html);
    const s = psState();
    s.grant = s.grant || {};
    s.grant.url = s.grant.url || meta.url || url;
    s.grant.sourceText = text;
    const items = psExtractStructureFromText(text);
    if (items.length) s.structure = [...(s.structure||[]), ...items];
    s.extractionReport = `Read ${meta.url || url}: extracted page text; detected ${items.length} candidate items. Heuristic only — verify.`;
    psSaveState();
    if (statusEl) statusEl.textContent = s.extractionReport;
    // update url field
    const urlField = document.getElementById('psG_url');
    if (urlField && !urlField.value) urlField.value = meta.url || url;
    toast(`${items.length} candidate items extracted; verify them.`);
  } catch (err) {
    const msg = err?.message || 'The website could not be read.';
    if (statusEl) statusEl.textContent = msg;
    toast(msg);
  } finally {
    try { orgAutofillBusy?.(false); } catch(e){}
  }
}

function psExportWord() {
  const s = psState();
  const blocks = [];
  blocks.push({ text: s.project?.title || s.grant?.callTitle || 'Grant application', level: 1 });
  const addSection = (title, text) => {
    blocks.push({ text: title, level: 2 });
    String(text||'').split(/\n/).forEach(line => { if (line.trim()) blocks.push({ text: line, level: 0 }); });
  };
  addSection('Donor and call details', `Donor: ${s.grant?.donor||''}\nCall: ${s.grant?.callTitle||''}\nSource: ${s.grant?.url||''}\nDeadline: ${s.grant?.deadline||''}\nGeography: ${s.grant?.country||''}\nAmount: ${s.grant?.amount||''}\nDuration: ${s.grant?.duration||''}`);
  addSection('Organization profile', orgProfileText(s));
  addSection('Donor priorities and requirements', s.grant?.priorities||'');
  (s.structure||[]).forEach((q,i) => {
    blocks.push({ text: `${i+1}. ${q.section||'Application'} — ${q.question||''}`, level: 3 });
    blocks.push({ text: q.answer||'[Draft answer required]', level: 0 });
  });
  addSection('Results framework (MEAL)', `${s.meal?.outcome||''}\n${s.meal?.logframe||''}`);
  (s.meal?.indicators||[]).forEach(ind => blocks.push({ text: `Indicator: ${ind.indicator} | Baseline: ${ind.baseline} | Target: ${ind.target} | MOV: ${ind.mov} | Assumption: ${ind.assumption}`, level: 0 }));
  const bl = s.budgetLines||[];
  addSection('Indicative budget', bl.map(l=>`${l.category} — ${l.name}: ${l.qty} × ${l.unit} ${l.currency} = ${(l.qty*l.unit).toFixed(2)} ${l.currency}`).join('\n'));
  addSection('Budget narrative', psBudgetNarrative(s, bl));
  addSection('Reviewer notes', s.qa?.notes||'');
  pwDownloadDocx('grant-application.docx', blocks);
  toast('Word document downloaded.');
}

function psExportPdf() {
  const s = psState();
  const esc = (x) => escapeHTML(x);
  const html = `
    <h1>${esc(s.project?.title || s.grant?.callTitle || 'Grant application')}</h1>
    <p class="meta">${esc(s.grant?.donor||'')} · ${esc(s.grant?.country||'')} · ${esc(s.grant?.deadline||'')}</p>
    <h2>Donor and call details</h2>
    <p>${esc(s.grant?.priorities||'')}</p>
    <h2>Organization profile</h2>
    <p style="white-space:pre-wrap">${esc(orgProfileText(s))}</p>
    <h2>Application questions and answers</h2>
    ${(s.structure||[]).map((q,i)=>`<h3>${i+1}. ${esc(q.question||'')}</h3><p style="white-space:pre-wrap">${esc(q.answer||'')}</p>`).join('')}
    <h2>Results framework (MEAL)</h2>
    <p style="white-space:pre-wrap">${esc(s.meal?.outcome||'')}\n${esc(s.meal?.logframe||'')}</p>
    <h2>Indicative budget</h2>
    <table><thead><tr><th>Line</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead><tbody>
      ${(s.budgetLines||[]).map(l=>`<tr><td>${esc(l.name)}</td><td>${l.qty}</td><td>${l.unit}</td><td>${(l.qty*l.unit).toFixed(2)} ${esc(l.currency)}</td></tr>`).join('')}
    </tbody></table>
    <h2>Reviewer notes</h2>
    <p style="white-space:pre-wrap">${esc(s.qa?.notes||'')}</p>
  `;
  pwPrintDocument('Grant application', html);
}

// Override renderStudio
window.renderStudio = function () { psRender(); };

// Also expose for tests
window.psState = psState;
window.psCollect = psCollect;
window.psRender = psRender;
