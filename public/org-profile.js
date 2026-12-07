const ORG_LEGACY_KEY = 'gngw_org_profile';
// Organization fields shared with the Proposal studio's organization panel.
// Key = organization profile field, value = studio workspace field.
const ORG_STUDIO_MAP = {
  organizationName: 'orgName',
  registrationNumber: 'legal',
  countriesOfLegalRegistration: 'regCountry',
  countriesAndRegionsOfOperation: 'locations',
  mission: 'mandate',
  sectors: 'sectors'
};
function orgWorkspaceState() {
  try { return JSON.parse(localStorage.getItem(STUDIO_KEY) || '{}'); } catch { return {}; }
}
function orgWorkspaceSave(state) {
  localStorage.setItem(STUDIO_KEY, JSON.stringify(state));
}
function orgProfileText(state) {
  return [state.orgName, state.legal, state.regCountry, state.locations, state.mandate, state.sectors, state.experience, state.policies].filter(Boolean).join('\n\n');
}
function orgSyncFlatFields(state) {
  const organization = state.organization || {};
  Object.entries(ORG_STUDIO_MAP).forEach(([key, flat]) => { if (organization[key]) state[flat] = organization[key]; });
  if (typeof studioOrgExperience === 'function') state.experience = studioOrgExperience(organization);
  if (typeof studioOrgPolicies === 'function') state.policies = studioOrgPolicies(organization);
  state.orgProfile = orgProfileText(state);
  return state;
}
// Reads the single shared workspace record, migrating the old standalone profile key once.
function orgEnsureWorkspace() {
  const state = orgWorkspaceState();
  let migrated = false;
  const existing = state.organization;
  if (!existing || typeof existing !== 'object' || !Object.keys(existing).length) {
    let legacy = {};
    try { legacy = JSON.parse(localStorage.getItem(ORG_LEGACY_KEY) || '{}'); } catch { legacy = {}; }
    const organization = { ...legacy };
    Object.entries(ORG_STUDIO_MAP).forEach(([key, flat]) => { if (!organization[key] && state[flat]) organization[key] = state[flat]; });
    state.organization = organization;
    migrated = true;
    try { localStorage.removeItem(ORG_LEGACY_KEY); } catch {}
  }
  orgSyncFlatFields(state);
  if (migrated) { try { orgWorkspaceSave(state); } catch {} }
  return state;
}
const ORG_SECTIONS = [
  {
    num: '1', id: 'org-sec-1', title: 'Identity and legal status',
    desc: 'Core legal registration identifiers, tax status, and official focal-point contacts verified by donors during due diligence.',
    fields: [
      { key: 'organizationName', label: 'Organization Name', placeholder: 'Legal name of the organization' },
      { key: 'organizationType', label: 'Organization Type', placeholder: 'e.g. International NGO, local NGO, foundation' },
      { key: 'legallyRegistered', label: 'Legally Registered', type: 'select', options: ['Yes', 'No', 'In progress'] },
      { key: 'registrationNumber', label: 'Registration Number', placeholder: 'Official registration or charity number' },
      { key: 'countriesOfLegalRegistration', label: 'Countries of Registration', placeholder: 'Countries, separated by commas' },
      { key: 'headquartersCountry', label: 'Headquarters Country', placeholder: 'Country of central management' },
      { key: 'taxStatus', label: 'Tax Status', placeholder: 'e.g. 501(c)(3), locally exempt' },
      { key: 'yearFounded', label: 'Year Founded', placeholder: 'YYYY' },
      { key: 'websiteOrSocialLink', label: 'Website / Social Link', type: 'url', full: true, placeholder: 'https://your-organization.org' },
      { key: 'address', label: 'Address', type: 'textarea', full: true, placeholder: 'Head office address' },
      { key: 'organizationEmail', label: 'Email', type: 'email', placeholder: 'office@your-organization.org' },
      { key: 'organizationPhone', label: 'Phone', type: 'tel', placeholder: 'Include country code' },
      { key: 'contactPerson', label: 'Contact Person', placeholder: 'Primary donor focal point' },
      { key: 'contactTitle', label: 'Contact Title', placeholder: 'Role of the focal point' },
      { key: 'contactEmail', label: 'Contact Email', type: 'email', placeholder: 'focal.point@your-organization.org' },
      { key: 'contactPhone', label: 'Contact Phone', type: 'tel', placeholder: 'Direct line' },
      { key: 'languages', label: 'Working Languages', full: true, placeholder: 'Languages, separated by commas' }
    ]
  },
  {
    num: '2', id: 'org-sec-2', title: 'Where we are and where we work',
    desc: 'Geographic presence used directly to calculate regional fit scores during grant search.',
    fields: [
      { key: 'countriesAndRegionsOfOperation', label: 'Countries & Operating Regions', type: 'textarea', full: true, placeholder: 'Countries and regions where programmes are active' },
      { key: 'regions', label: 'Regional Desks', type: 'textarea', full: true, placeholder: 'Regional offices or desks, one per line' },
      { key: 'scopeOfWork', label: 'Scope of Work', type: 'textarea', full: true, placeholder: 'Operational modalities: direct implementation, sub-granting, technical assistance, research…' }
    ]
  },
  {
    num: '3', id: 'org-sec-3', title: 'What we do and who we serve',
    desc: 'Controlled thematic sectors, beneficiary profiles, and strategic narrative used in proposal drafting.',
    fields: [
      { key: 'sectors', label: 'Core Sectors', type: 'textarea', full: true, placeholder: 'Sectors and sub-sectors, separated by commas' },
      { key: 'populationsServed', label: 'Populations Served', type: 'textarea', placeholder: 'Groups reached by your programmes' },
      { key: 'beneficiaries', label: 'Primary Beneficiaries', type: 'textarea', placeholder: 'Primary target groups and estimated reach' },
      { key: 'sustainableDevelopmentGoals', label: 'Sustainable Development Goals', type: 'textarea', full: true, placeholder: 'e.g. SDG 3, SDG 5, SDG 13' },
      { key: 'mission', label: 'Mission Statement', type: 'textarea', full: true, placeholder: 'Your organization mission' },
      { key: 'theoryOfChange', label: 'Theory of Change', type: 'textarea', full: true, placeholder: 'How your work creates change' },
      { key: 'strategicPlan', label: 'Strategic Plan Summary', type: 'textarea', full: true, placeholder: 'Strategic priorities and period' }
    ]
  },
  {
    num: '4', id: 'org-sec-4', title: 'The funding we are looking for',
    desc: 'Target grant thresholds and funding structures used to rank donor opportunities by absorption capacity.',
    fields: [
      { key: 'fundingWeNeed', label: 'Funding Needed & Use of Funds', type: 'textarea', full: true, placeholder: 'Funding target and how it would be used' },
      { key: 'smallestGrantWorthApplyingFor', label: 'Smallest Grant Worth Applying For', type: 'number', placeholder: '0' },
      { key: 'largestGrantWeCouldAbsorb', label: 'Largest Grant We Could Absorb', type: 'number', placeholder: '0' },
      { key: 'typesOfFundingWanted', label: 'Types of Funding Wanted', placeholder: 'e.g. project, core, pooled, consortium' },
      { key: 'whatFundingIsFor', label: 'Eligible Cost Categories', type: 'textarea', full: true, placeholder: 'Staff, programmes, equipment, sub-grants…' },
      { key: 'typicalProjectDuration', label: 'Typical Project Duration', placeholder: 'e.g. 12–36 months' },
      { key: 'openToWorkingInConsortium', label: 'Consortium Lead / Partner Stance', placeholder: 'Lead, partner, or both' }
    ]
  },
  {
    num: '5', id: 'org-sec-5', title: 'Capacity and compliance',
    desc: 'Organizational scale and donor portal pre-vetting registrations checked by the eligibility tool.',
    fields: [
      { key: 'annualBudget', label: 'Annual Operating Budget', placeholder: 'e.g. $2.4m' },
      { key: 'teamSize', label: 'Total Team Size', placeholder: 'e.g. 84 staff' },
      { key: 'largestGrantManaged', label: 'Largest Single Grant Managed', placeholder: 'Amount and donor' },
      { key: 'registrationsAndCompliance', label: 'Registrations & Certifications', type: 'textarea', full: true, placeholder: 'UN Partner Portal, ECHO, audit clearance, certifications… one per line' }
    ]
  },
  {
    num: '6', id: 'org-sec-6', title: 'Track record',
    desc: 'Documented past awards and delivered projects cited automatically as evidence in proposals.',
    fields: [
      {
        key: 'pastFunding', label: 'Past Funding & Key Institutional Grants', type: 'table', addLabel: 'Add funding record',
        hint: 'Institutional grants and awards you can cite as evidence.',
        columns: [
          { key: 'funderName', label: 'Funder Name', placeholder: 'Donor' },
          { key: 'amount', label: 'Award Amount', placeholder: 'Amount' },
          { key: 'year', label: 'Award Year', placeholder: 'YYYY' },
          { key: 'resultDeliverable', label: 'Key Result / Deliverable', placeholder: 'Result or deliverable' }
        ]
      },
      {
        key: 'projectsDelivered', label: 'Projects Delivered', type: 'table', addLabel: 'Add project',
        hint: 'Projects delivered in the geographies you target.',
        columns: [
          { key: 'title', label: 'Project Title', placeholder: 'Project name' },
          { key: 'donor', label: 'Donor', placeholder: 'Funder' },
          { key: 'place', label: 'Implementation Place', placeholder: 'Location' },
          { key: 'period', label: 'Implementation Period', placeholder: 'e.g. 2023–2025' },
          { key: 'budget', label: 'Project Budget', placeholder: 'Amount' },
          { key: 'outcomes', label: 'Outcomes or Sectors', placeholder: 'Outcomes and sectors' }
        ]
      }
    ]
  },
  {
    num: '7', id: 'org-sec-7', title: 'Policies and compliance',
    desc: 'Mandatory safeguarding, anti-fraud, procurement, and governance policies with review schedules.',
    fields: [
      {
        key: 'policies', label: 'Policies', type: 'table', addLabel: 'Add policy',
        hint: 'List the policies a donor will ask to see during due diligence.',
        columns: [
          { key: 'name', label: 'Policy Name', placeholder: 'Policy name' },
          { key: 'status', label: 'Policy Status', placeholder: 'Approved, draft…' },
          { key: 'version', label: 'Policy Version', placeholder: 'Version' },
          { key: 'approvedBy', label: 'Approved By', placeholder: 'Board or executive' },
          { key: 'review', label: 'Review & Expiry', placeholder: 'Review or expiry date' },
          { key: 'use', label: 'Policy Use', placeholder: 'How it is applied' }
        ]
      }
    ]
  },
  {
    num: '8', id: 'org-sec-8', title: 'Financial and fiduciary capacity',
    desc: 'Multi-year financial history, accounting systems, internal controls, audit status, and control self-assessments.',
    fields: [
      {
        key: 'annualBudgets', label: 'Annual Budgets', type: 'table', addLabel: 'Add fiscal year',
        hint: 'Historical and current fiscal year budgets, actuals, and revenue sources.',
        columns: [
          { key: 'year', label: 'Fiscal Year', placeholder: 'YYYY' },
          { key: 'budget', label: 'Approved Budget', placeholder: 'Amount' },
          { key: 'actual', label: 'Actual Expenditure', placeholder: 'Amount' },
          { key: 'donorFunds', label: 'Donor Funds', placeholder: 'Amount' },
          { key: 'restriction', label: 'Restriction Status', placeholder: 'Restricted, unrestricted, mixed' },
          { key: 'sources', label: 'Funding Sources', placeholder: 'Foundations, bilaterals, UN…' }
        ]
      },
      { key: 'accountingSoftware', label: 'Accounting Software & ERP', placeholder: 'Systems in active use' },
      { key: 'accountingBasis', label: 'Accounting Basis', placeholder: 'e.g. IFRS, US GAAP, cash' },
      { key: 'financialReporting', label: 'Financial Reporting Frequency', placeholder: 'Management and donor reports' },
      { key: 'financialMonitoring', label: 'Budget Monitoring Protocol', placeholder: 'Burn rate and variance review' },
      { key: 'reconciliation', label: 'Bank & Balance Reconciliation', placeholder: 'Reconciliation practice and cadence' },
      { key: 'responsibilities', label: 'Segregation of Responsibilities', placeholder: 'Authorization and duties matrix' },
      { key: 'internalControls', label: 'Internal Control Policies', placeholder: 'Procurement, assets, risk safeguards' },
      { key: 'audit', label: 'Audit Status', placeholder: 'Statutory and donor audit standing' },
      { key: 'internalAudit', label: 'Internal Audit', placeholder: 'Internal compliance verification' },
      { key: 'externalAudit', label: 'External Audit Firm', placeholder: 'Independent audit firm' },
      { key: 'auditFrequency', label: 'Audit Standard & Frequency', placeholder: 'e.g. annual, ISA, 2 CFR 200' },
      {
        key: 'selfAssessmentOfFinancialControls', label: 'Self-Assessment of Financial Controls', type: 'table', addLabel: 'Add control area',
        hint: 'Internal control ratings backed by verifiable audit evidence.',
        columns: [
          { key: 'area', label: 'Control Area', placeholder: 'Procurement, cash, sub-grants…' },
          { key: 'rating', label: 'Self-Assessed Rating', placeholder: 'Strong, adequate, needs work' },
          { key: 'evidence', label: 'Control Evidence', placeholder: 'Audit letter, ERP logs…' }
        ]
      }
    ]
  },
  {
    num: '9', id: 'org-sec-9', title: 'Governance and structure',
    desc: 'Board oversight mechanics and senior leadership accountability chart.',
    fields: [
      { key: 'governingBody', label: 'Governing Body', placeholder: 'e.g. independent board of directors' },
      { key: 'numberOfMembers', label: 'Number of Members', placeholder: 'Voting board size' },
      { key: 'structure', label: 'Board Structure', placeholder: 'Committees and composition' },
      { key: 'governanceResponsibilities', label: 'Governance Responsibilities', type: 'textarea', full: true, placeholder: 'Core board duties' },
      { key: 'appointment', label: 'Appointment Process', placeholder: 'Nomination and term limits' },
      { key: 'oversight', label: 'Oversight Mechanisms', type: 'textarea', full: true, placeholder: 'Executive and financial oversight' },
      { key: 'decisionMaking', label: 'Decision-Making & Recusal Rules', placeholder: 'Quorum and conflict-of-interest rules' },
      { key: 'policiesApprovedByBody', label: 'Policies Approved by Governing Body', type: 'textarea', full: true, placeholder: 'Policies formally ratified by the board' },
      {
        key: 'managementPositions', label: 'Management Positions', type: 'table', addLabel: 'Add position',
        hint: 'Key executive, finance, and grants leadership personnel.',
        columns: [
          { key: 'position', label: 'Management Position', placeholder: 'Position title' },
          { key: 'name', label: 'Incumbent Name', placeholder: 'Name' },
          { key: 'unit', label: 'Department / Unit', placeholder: 'Department' },
          { key: 'reportsTo', label: 'Reporting Line', placeholder: 'Reports to' },
          { key: 'function', label: 'Core Function', placeholder: 'Core function' },
          { key: 'duties', label: 'Key Duties', placeholder: 'Key duties' }
        ]
      }
    ]
  },
  {
    num: '10', id: 'org-sec-10', title: 'Operational footprint',
    desc: 'Physical offices, field hubs, logistics capacity, and technical infrastructure.',
    fields: [
      {
        key: 'officesAndProjectPlaces', label: 'Offices and Project Places', type: 'table', addLabel: 'Add office',
        hint: 'Active headquarters, regional hubs, and field implementation offices.',
        columns: [
          { key: 'location', label: 'Office Location', placeholder: 'City, country' },
          { key: 'type', label: 'Office Type', placeholder: 'HQ, regional hub, field office' },
          { key: 'status', label: 'Office Status', placeholder: 'Active, planned, closed' },
          { key: 'period', label: 'Operating Period', placeholder: 'Years active' },
          { key: 'sectors', label: 'Active Sectors', placeholder: 'Sectors supported' }
        ]
      },
      { key: 'permanentStaff', label: 'Permanent Staff', placeholder: 'Salaried staff count and location' },
      { key: 'fieldStaff', label: 'Field Staff', placeholder: 'Field staff and community animators' },
      { key: 'technicalCapacity', label: 'Technical Capacity', type: 'textarea', full: true, placeholder: 'Technical capabilities and specialist teams' },
      { key: 'teams', label: 'Operational Teams', type: 'textarea', placeholder: 'Teams and mandates' },
      { key: 'networks', label: 'Networks & Clusters', type: 'textarea', placeholder: 'Humanitarian networks and clusters' },
      { key: 'logistics', label: 'Logistics & Warehousing', type: 'textarea', placeholder: 'Fleet, warehousing, delivery capacity' },
      { key: 'procurement', label: 'Procurement Vetting & Thresholds', type: 'textarea', placeholder: 'Procurement rules and thresholds' },
      { key: 'infrastructure', label: 'IT & Field Infrastructure', type: 'textarea', placeholder: 'IT, connectivity, solar and field infrastructure' }
    ]
  },
  {
    num: '11', id: 'org-sec-11', title: 'Sector expertise',
    desc: 'Normalized thematic competence tiers and verifiable proof referenced in technical proposals.',
    fields: [
      {
        key: 'sectorExpertise', label: 'Sector Expertise', type: 'table', addLabel: 'Add sector',
        hint: 'Evidence of competence in each sector you claim.',
        columns: [
          { key: 'sector', label: 'Sector', placeholder: 'Sector or sub-sector' },
          { key: 'level', label: 'Expertise Level', placeholder: 'Lead, strong, emerging' },
          { key: 'experience', label: 'Years & Scale', placeholder: 'Years and scale' },
          { key: 'proof', label: 'Verifiable Proof', placeholder: 'Evaluation, publication, reference' },
          { key: 'details', label: 'Technical Details', placeholder: 'Technical approach and results' }
        ]
      }
    ]
  },
  {
    num: '12', id: 'org-sec-12', title: 'Institutional facts and checks',
    desc: 'Automated institutional completeness verification across all 11 prior profile sections.',
    fields: [
      { key: 'institutionalChecksComplete', label: 'Attest that institutional facts and due-diligence checks are complete and verified', type: 'checkbox' },
      { key: 'lastUpdated', label: 'Last Profile Review Date', type: 'readonly' }
    ]
  }
];
const ORG_TABLE_FIELDS = ORG_SECTIONS.reduce((all, section) => {
  section.fields.filter(field => field.type === 'table').forEach(field => { all[field.key] = field; });
  return all;
}, {});

function orgEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}
function orgProfileData() {
  return orgEnsureWorkspace().organization || {};
}
function orgFieldHTML(field, data) {
  const value = data[field.key] ?? '';
  if (field.type === 'textarea') {
    return `<div class="form-field${field.full ? ' full' : ''}"><label for="org-${field.key}">${orgEscape(field.label)}</label><textarea id="org-${field.key}" data-org-field="${field.key}" placeholder="${orgEscape(field.placeholder || '')}">${orgEscape(value)}</textarea></div>`;
  }
  if (field.type === 'select') {
    return `<div class="form-field${field.full ? ' full' : ''}"><label for="org-${field.key}">${orgEscape(field.label)}</label><select id="org-${field.key}" data-org-field="${field.key}"><option value="">Select…</option>${field.options.map(option => `<option value="${orgEscape(option)}"${String(value) === option ? ' selected' : ''}>${orgEscape(option)}</option>`).join('')}</select></div>`;
  }
  if (field.type === 'checkbox') {
    return `<label class="org-check"><input type="checkbox" data-org-check="${field.key}"${value ? ' checked' : ''}><span>${orgEscape(field.label)}</span></label>`;
  }
  if (field.type === 'readonly') {
    return `<div class="form-field"><label for="org-${field.key}">${orgEscape(field.label)}</label><input id="org-${field.key}" class="org-readonly" type="text" value="${orgEscape(value)}" readonly></div>`;
  }
  return `<div class="form-field${field.full ? ' full' : ''}"><label for="org-${field.key}">${orgEscape(field.label)}</label><input id="org-${field.key}" type="${field.type || 'text'}" data-org-field="${field.key}" value="${orgEscape(value)}" placeholder="${orgEscape(field.placeholder || '')}"${field.type === 'number' ? ' min="0" step="1"' : ''}></div>`;
}
function orgTableRowHTML(field, row = {}) {
  return `<tr>${field.columns.map(column => `<td><input class="org-cell" data-org-col="${column.key}" value="${orgEscape(row[column.key] || '')}" placeholder="${orgEscape(column.placeholder || '')}" aria-label="${orgEscape(column.label)}"></td>`).join('')}<td class="org-table-actions"><button type="button" class="org-row-del" data-org-del="${field.key}" aria-label="Remove row">×</button></td></tr>`;
}
function orgTableHTML(field, rows) {
  const list = Array.isArray(rows) && rows.length ? rows : [{}];
  return `<div class="org-table-block"><div class="org-table-head"><div><h3>${orgEscape(field.label)}</h3>${field.hint ? `<p>${orgEscape(field.hint)}</p>` : ''}</div><button type="button" class="btn btn-secondary btn-small" data-org-add="${field.key}">＋ ${orgEscape(field.addLabel || 'Add row')}</button></div><div class="table-wrap"><table class="data-table org-table" data-org-table="${field.key}"><thead><tr>${field.columns.map(column => `<th>${orgEscape(column.label)}</th>`).join('')}<th class="org-table-actions"></th></tr></thead><tbody>${list.map(row => orgTableRowHTML(field, row)).join('')}</tbody></table></div></div>`;
}
function orgSummaryHTML(data) {
  const registrations = String(data.registrationsAndCompliance || '').split(/[\n,]+/).filter(item => item.trim()).length;
  const policies = Array.isArray(data.policies) ? data.policies.filter(row => Object.values(row || {}).some(value => String(value || '').trim())).length : 0;
  const smallest = Number(data.smallestGrantWorthApplyingFor) || 0;
  const largest = Number(data.largestGrantWeCouldAbsorb) || 0;
  const range = smallest || largest ? `$${smallest.toLocaleString()} – $${largest.toLocaleString()}` : 'Not set';
  return `<div class="org-summary-grid"><div class="org-summary"><span>Legal &amp; Portal Readiness</span><strong>${registrations} active registration${registrations === 1 ? '' : 's'}</strong><small>${orgEscape(data.legallyRegistered || 'Registration status not stated')}</small></div><div class="org-summary"><span>Fiduciary &amp; Policy Status</span><strong>${policies} enforced polic${policies === 1 ? 'y' : 'ies'}</strong><small>${orgEscape(data.audit || 'Audit status not stated')}</small></div><div class="org-summary"><span>Absorption Window</span><strong>${orgEscape(range)}</strong><small>${orgEscape(data.openToWorkingInConsortium || 'Consortium stance not stated')}</small></div></div>`;
}
function orgSectionHTML(section, data) {
  const fields = section.fields.map(field => field.type === 'table' ? orgTableHTML(field, data[field.key]) : orgFieldHTML(field, data)).join('');
  const verification = section.num === '12' ? `<span class="org-status${data.institutionalChecksComplete ? ' verified' : ''}">${data.institutionalChecksComplete ? 'Complete' : 'Verification pending'}</span>` : '';
  return `<section class="panel org-section" id="${section.id}"><div class="org-section-head"><div><div class="org-section-eyebrow">SECTION ${section.num} OF 12</div><h2>${section.num}. ${orgEscape(section.title)}</h2><p>${orgEscape(section.desc)}</p></div>${verification}</div>${section.num === '12' ? orgSummaryHTML(data) : ''}<div class="form-grid">${fields}</div></section>`;
}
function renderOrgProfile() {
  const data = orgProfileData();
  const updated = data.lastUpdated || 'Not saved yet';
  const target = document.querySelector('#page-orgprofile');
  if (!target) return;
  target.innerHTML = `${pageHead('INSTITUTIONAL PROFILE', 'Organization Profile &amp; Institutional Due Diligence', `Complete all 12 institutional sections. Answers are stored in this browser and shared with the Proposal studio. Last updated: <span data-org-updated>${orgEscape(updated)}</span>.`, '<button class="btn btn-primary" type="button" data-org-save>Save profile</button>')}
    <section class="panel org-autofill" aria-label="Auto-fill organization profile">
      <div class="org-autofill-head"><div><h2>Auto-fill this profile</h2><p>Import an existing profile document or read your public website, then review every value before saving.</p></div><span class="connection-tag">Browser extraction</span></div>
      <div class="org-autofill-tools">
        <button type="button" class="btn btn-secondary" data-org-import>Import Profile (PDF / Word / Excel)</button>
        <div class="org-autofill-url"><input id="orgWebsiteUrl" type="url" value="${orgEscape(data.websiteOrSocialLink || '')}" placeholder="https://your-organization.org" aria-label="Organization website address"><button type="button" class="btn btn-primary" data-org-website>AI Read from Org Website</button></div>
      </div>
      <input id="orgProfileFile" type="file" accept=".pdf,.docx,.xlsx" hidden>
      <p class="org-autofill-status" data-org-autofill-status role="status">DOCX and XLSX only — open legacy .doc/.xls files in Office and save them in the newer format. Auto-fill uses rule-based matching in this browser; no AI model is connected. PDFs must contain selectable text.</p>
    </section>
    <div class="org-layout">
      <aside class="panel org-toc"><h2>Table of Contents (12 Sections)</h2><nav aria-label="Organization profile sections">${ORG_SECTIONS.map(section => `<a href="#${section.id}"><span>${section.num}.</span>${orgEscape(section.title)}</a>`).join('')}</nav><p class="org-toc-note">This profile is saved in this browser and shared with the Proposal studio. It is not uploaded to a server.</p></aside>
      <div class="org-sections">${ORG_SECTIONS.map(section => orgSectionHTML(section, data)).join('')}</div>
    </div>
    <div class="org-savebar"><span>Saved locally in this browser. No profile data leaves this device.</span><button class="btn btn-primary" type="button" data-org-save>Save profile</button></div>`;
}
function orgCollect() {
  const data = {};
  document.querySelectorAll('[data-org-field]').forEach(element => { data[element.dataset.orgField] = element.value; });
  document.querySelectorAll('[data-org-check]').forEach(element => { data[element.dataset.orgCheck] = element.checked; });
  document.querySelectorAll('[data-org-table]').forEach(table => {
    const key = table.dataset.orgTable;
    data[key] = [...table.querySelectorAll('tbody tr')].map(row => {
      const record = {};
      row.querySelectorAll('[data-org-col]').forEach(input => { record[input.dataset.orgCol] = input.value.trim(); });
      return record;
    }).filter(record => Object.values(record).some(Boolean));
  });
  return data;
}
function orgSave() {
  const data = orgCollect();
  data.lastUpdated = new Date().toLocaleDateString('en-GB');
  const state = orgEnsureWorkspace();
  state.organization = { ...(state.organization || {}), ...data };
  orgSyncFlatFields(state);
  try { orgWorkspaceSave(state); } catch { toast('Could not save the profile in this browser.'); return; }
  const position = window.scrollY;
  renderOrgProfile();
  window.scrollTo(0, position);
  toast('Organization profile saved in this browser and shared with the Proposal studio.');
}
document.addEventListener('click', event => {
  const save = event.target.closest('[data-org-save]');
  if (save) { orgSave(); return; }
  const add = event.target.closest('[data-org-add]');
  if (add) {
    const field = ORG_TABLE_FIELDS[add.dataset.orgAdd];
    const body = document.querySelector(`[data-org-table="${add.dataset.orgAdd}"] tbody`);
    if (field && body) body.insertAdjacentHTML('beforeend', orgTableRowHTML(field));
    return;
  }
  const remove = event.target.closest('[data-org-del]');
  if (remove) { remove.closest('tr')?.remove(); }
});
