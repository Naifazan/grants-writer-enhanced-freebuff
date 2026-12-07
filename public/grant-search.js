/* Grant Search reform — comprehensive funding opportunity discovery.
   Rule-based browser tooling only. No live donor feeds are connected;
   all opportunities below are illustrative sample records. */
'use strict';

const GS_STORAGE_KEY = 'gngw_grant_search_v1';
const GS_SAVED_KEY = 'gngw_saved_grants';
const GS_SEARCHES_KEY = 'gngw_saved_searches';

const GS_COUNTRIES = [
  'Afghanistan','Bangladesh','Ethiopia','India','Indonesia','Kenya','Lebanon','Myanmar','Nepal','Nigeria','Pakistan','Philippines','Somalia','South Sudan','Sudan','Syria','Ukraine','Yemen','Zimbabwe',
  'Egypt','Jordan','Iraq','Turkey','Tunisia','Morocco','Algeria','Libya',
  'Ghana','Senegal','Mali','Burkina Faso','Niger','Chad','Cameroon','Democratic Republic of the Congo','Central African Republic','Mozambique','Malawi','Zambia','Uganda','Rwanda','Tanzania',
  'Colombia','Haiti','Guatemala','Honduras','El Salvador','Nicaragua','Venezuela','Peru','Bolivia',
  'Global','Multi-country','Regional (Africa)','Regional (MENA)','Regional (Asia)','Regional (Latin America)'
];

const GS_SECTORS = [
  { name: 'WASH', subs: ['Water supply', 'Sanitation', 'Hygiene promotion', 'WASH in emergencies'] },
  { name: 'Health', subs: ['Primary health care', 'Maternal & child health', 'Nutrition', 'Mental health', 'Health systems'] },
  { name: 'Education', subs: ['Basic education', 'Girls education', 'TVET', 'Inclusive education', 'Early childhood'] },
  { name: 'Protection', subs: ['Child protection', 'GBV prevention', 'Legal aid', 'Mine action', 'Psychosocial support'] },
  { name: 'Livelihoods', subs: ['Income generation', 'Agriculture', 'Vocational training', 'Market systems', 'Financial inclusion'] },
  { name: 'Climate & Environment', subs: ['Adaptation', 'Mitigation', 'Disaster risk reduction', 'Natural resource management'] },
  { name: 'Governance', subs: ['Local governance', 'Accountability', 'Civil society strengthening', 'Peacebuilding'] },
  { name: 'Gender', subs: ['Women empowerment', 'Gender mainstreaming', 'Men engagement'] },
  { name: 'Humanitarian Response', subs: ['Emergency relief', 'Cash & voucher assistance', 'Shelter', 'Food security'] },
  { name: 'Resilience', subs: ['Community resilience', 'Social cohesion', 'Disaster preparedness'] }
];

const GS_APPLICANT_TYPES = [
  'International NGO', 'Local / National NGO', 'Community-based organisation', 'Consortium lead', 'Academic / research institute',
  'Government entity', 'Private sector', 'UN agency partner', 'Faith-based organisation'
];

const GS_GRANT_TYPES = ['Project grant', 'Programme grant', 'Core / institutional support', 'Emergency response', 'Research grant', 'Capacity building'];
const GS_FUNDING_MECHANISMS = ['Direct grant', 'Pooled fund', 'Consortium', 'Sub-grant', 'Challenge fund', 'Innovation fund'];
const GS_STATUSES = ['Open', 'Upcoming', 'Closed'];

const GS_OPPORTUNITIES = [
  {
    id: 'gs-yhf-01', title: 'Emergency WASH and health response', donor: 'Yemen Humanitarian Fund (YHF)', initials: 'YH', donorType: 'UN pooled fund',
    donorLink: 'https://www.unocha.org/yemen', sectors: ['WASH', 'Health'], subSectors: ['WASH in emergencies', 'Primary health care'],
    countries: ['Yemen'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead'],
    amountMin: 50000, amountMax: 250000, currency: 'USD', deadline: '2026-03-15', status: 'Open',
    grantType: 'Emergency response', fundingMechanism: 'Pooled fund', consortiumRequired: false, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.unocha.org/yemen', publicationDate: '2026-01-10', lastVerified: '2026-02-01',
    description: 'Supports life-saving WASH and health interventions in Yemen through a country-based pooled fund.',
    tags: ['Humanitarian', 'Local partners', 'WASH'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Demonstrated WASH and health delivery in Yemen within the last 3 years.',
    mandatoryDocs: ['Project proposal', 'Budget', 'Logframe', 'Partner agreements', 'Safeguarding policy'],
    fundingRestrictions: 'No construction of permanent infrastructure; cash-based assistance capped at 30% of budget.',
    thematicPriorities: ['Emergency WASH', 'Primary health care', 'Cholera prevention']
  },
  {
    id: 'gs-gcf-02', title: 'Community resilience and climate adaptation', donor: 'Green Climate Fund (GCF)', initials: 'GF', donorType: 'Climate finance',
    donorLink: 'https://www.greenclimate.fund/', sectors: ['Climate & Environment', 'Livelihoods'], subSectors: ['Adaptation', 'Community resilience'],
    countries: ['Multi-country', 'Kenya', 'Ethiopia', 'Bangladesh'], applicantTypes: ['Consortium lead', 'International NGO'],
    amountMin: 250000, amountMax: 1000000, currency: 'USD', deadline: '2026-05-30', status: 'Open',
    grantType: 'Programme grant', fundingMechanism: 'Consortium', consortiumRequired: true, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.greenclimate.fund/', publicationDate: '2025-11-20', lastVerified: '2026-01-15',
    description: 'Funds community-level climate adaptation through accredited entities and consortium partners.',
    tags: ['Climate resilience', 'Adaptation', 'Consortium'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Accredited entity or partnership with one; prior climate adaptation portfolio.',
    mandatoryDocs: ['Concept note', 'Funding proposal', 'Environmental & social assessment', 'Gender assessment'],
    fundingRestrictions: 'Requires accredited entity; sub-grants to local NGOs permitted.',
    thematicPriorities: ['Adaptation', 'Resilience', 'Gender-responsive climate action']
  },
  {
    id: 'gs-eu-03', title: 'Women-led economic empowerment', donor: 'European Union (EU)', initials: 'EU', donorType: 'Multilateral / bilateral',
    donorLink: 'https://international-partnerships.ec.europa.eu/', sectors: ['Livelihoods', 'Gender', 'Education'], subSectors: ['Income generation', 'Women empowerment', 'TVET'],
    countries: ['Yemen', 'Multi-country', 'Jordan', 'Lebanon'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead'],
    amountMin: 100000, amountMax: 500000, currency: 'EUR', deadline: '2026-04-20', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://ec.europa.eu/info/funding-tenders', publicationDate: '2026-01-05', lastVerified: '2026-02-10',
    description: 'Supports women-led economic participation, skills and market access in fragile contexts.',
    tags: ['Women-led', 'Economic inclusion', 'EU'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Prior EU-funded project management experience preferred.',
    mandatoryDocs: ['Concept note', 'Full proposal', 'Budget', 'Logical framework', 'Partnership statement'],
    fundingRestrictions: 'Co-financing of at least 10% required; visibility obligations apply.',
    thematicPriorities: ['Gender equality', 'Economic empowerment', 'Skills development']
  },
  {
    id: 'gs-unicef-04', title: 'Community services and child wellbeing', donor: 'UNICEF', initials: 'UN', donorType: 'UN agency',
    donorLink: 'https://www.unicef.org/partnerships', sectors: ['Education', 'Health', 'Protection'], subSectors: ['Basic education', 'Primary health care', 'Child protection'],
    countries: ['Yemen', 'Multi-country'], applicantTypes: ['International NGO', 'Local / National NGO'],
    amountMin: 25000, amountMax: 100000, currency: 'USD', deadline: '2026-02-28', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.unicef.org/partnerships', publicationDate: '2025-12-15', lastVerified: '2026-01-20',
    description: 'Funds community-based essential services and child protection in priority countries.',
    tags: ['Community services', 'Child wellbeing', 'UNICEF'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Registered NGO with child safeguarding policy and audited financials.',
    mandatoryDocs: ['Proposal', 'Budget', 'Safeguarding policy', 'Audit report'],
    fundingRestrictions: 'Indirect costs capped at 8%; no capital expenditure.',
    thematicPriorities: ['Child wellbeing', 'Education access', 'Health services']
  },
  {
    id: 'gs-bmz-05', title: 'Agriculture and livelihood resilience', donor: 'BMZ / Engagement Global (Bengo)', initials: 'BM', donorType: 'Government / implementing partner',
    donorLink: 'https://www.bengo.engagement-global.de/', sectors: ['Livelihoods', 'Climate & Environment'], subSectors: ['Agriculture', 'Income generation', 'Disaster risk reduction'],
    countries: ['Yemen', 'Multi-country', 'Ethiopia', 'Kenya'], applicantTypes: ['International NGO', 'Local / National NGO'],
    amountMin: 100000, amountMax: 500000, currency: 'EUR', deadline: '2026-06-15', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.bengo.engagement-global.de/', publicationDate: '2026-01-20', lastVerified: '2026-02-05',
    description: 'Supports transitional assistance and resilient livelihoods through civil society partners.',
    tags: ['Resilience', 'Local partnerships', 'BMZ'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Civil society organisation with 3+ years of livelihood programming.',
    mandatoryDocs: ['Project outline', 'Budget', 'Partner CVs', 'Monitoring plan'],
    fundingRestrictions: 'German NGO partnership required for international applicants.',
    thematicPriorities: ['Livelihood resilience', 'Food security', 'Local capacity']
  },
  {
    id: 'gs-undp-06', title: 'Local governance and social cohesion', donor: 'United Nations Development Programme (UNDP)', initials: 'DP', donorType: 'UN agency',
    donorLink: 'https://www.undp.org/partnerships', sectors: ['Governance', 'Protection', 'Livelihoods'], subSectors: ['Local governance', 'Peacebuilding', 'Social cohesion'],
    countries: ['Yemen', 'Multi-country', 'Iraq', 'Syria'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead'],
    amountMin: 75000, amountMax: 300000, currency: 'USD', deadline: '2026-05-10', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.undp.org/partnerships', publicationDate: '2026-01-25', lastVerified: '2026-02-08',
    description: 'Funds community-led recovery, social cohesion and accountable local services.',
    tags: ['Recovery', 'Social cohesion', 'UNDP'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Experience in governance and community mobilisation in fragile settings.',
    mandatoryDocs: ['Proposal', 'Budget', 'Results framework', 'Risk assessment'],
    fundingRestrictions: 'Government counterpart engagement required.',
    thematicPriorities: ['Social cohesion', 'Local governance', 'Inclusive recovery']
  },
  {
    id: 'gs-usaid-07', title: 'Resilient food systems and nutrition', donor: 'USAID', initials: 'US', donorType: 'Bilateral development agency',
    donorLink: 'https://www.usaid.gov/', sectors: ['Livelihoods', 'Health', 'Climate & Environment'], subSectors: ['Agriculture', 'Nutrition', 'Disaster risk reduction'],
    countries: ['Kenya', 'Ethiopia', 'Somalia', 'Multi-country'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead'],
    amountMin: 500000, amountMax: 5000000, currency: 'USD', deadline: '2026-07-01', status: 'Open',
    grantType: 'Programme grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.grants.gov/', publicationDate: '2026-02-01', lastVerified: '2026-02-12',
    description: 'Large-scale food systems and nutrition programming in the Horn of Africa.',
    tags: ['Food security', 'Nutrition', 'USAID'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Prior USAID award management and compliance systems.',
    mandatoryDocs: ['Application', 'Budget', 'MEAL plan', 'Past performance', 'NICRA'],
    fundingRestrictions: 'Requires SAM registration; indirect cost rate negotiation.',
    thematicPriorities: ['Food security', 'Nutrition', 'Resilience']
  },
  {
    id: 'gs-echo-08', title: 'Humanitarian assistance and emergency preparedness', donor: 'European Commission (ECHO)', initials: 'EC', donorType: 'Humanitarian funding mechanism',
    donorLink: 'https://ec.europa.eu/echo/', sectors: ['Humanitarian Response', 'WASH', 'Protection'], subSectors: ['Emergency relief', 'Cash & voucher assistance', 'Shelter'],
    countries: ['Yemen', 'Syria', 'Ukraine', 'Multi-country'], applicantTypes: ['International NGO', 'Consortium lead'],
    amountMin: 200000, amountMax: 2000000, currency: 'EUR', deadline: '2026-03-31', status: 'Upcoming',
    grantType: 'Emergency response', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://ec.europa.eu/echo/funding', publicationDate: '2026-02-10', lastVerified: '2026-02-12',
    description: 'Humanitarian action and emergency preparedness in crisis-affected countries.',
    tags: ['Humanitarian', 'ECHO', 'Emergency'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'ECHO framework partnership agreement or consortium with FPA holder.',
    mandatoryDocs: ['Single form', 'Budget', 'Logframe', 'Security plan'],
    fundingRestrictions: 'FPA or consortium with FPA holder required.',
    thematicPriorities: ['Humanitarian response', 'Emergency preparedness', 'Protection']
  },
  {
    id: 'gs-gef-09', title: 'Biodiversity and sustainable landscapes', donor: 'Global Environment Facility (GEF)', initials: 'GE', donorType: 'International foundation',
    donorLink: 'https://www.thegef.org/', sectors: ['Climate & Environment'], subSectors: ['Natural resource management', 'Mitigation'],
    countries: ['Multi-country', 'Indonesia', 'Brazil', 'Kenya'], applicantTypes: ['International NGO', 'Consortium lead', 'Academic / research institute'],
    amountMin: 100000, amountMax: 750000, currency: 'USD', deadline: '2026-08-15', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Consortium', consortiumRequired: true, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.thegef.org/', publicationDate: '2025-10-01', lastVerified: '2026-01-30',
    description: 'Supports biodiversity conservation and sustainable land management projects.',
    tags: ['Biodiversity', 'Environment', 'GEF'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'GEF project execution experience or partnership with implementing agency.',
    mandatoryDocs: ['Project concept', 'Full proposal', 'Environmental assessment'],
    fundingRestrictions: 'Requires GEF implementing agency partnership.',
    thematicPriorities: ['Biodiversity', 'Sustainable landscapes', 'Climate']
  },
  {
    id: 'gs-ford-10', title: 'Civic engagement and social justice', donor: 'Ford Foundation', initials: 'FF', donorType: 'International foundation',
    donorLink: 'https://www.fordfoundation.org/', sectors: ['Governance', 'Gender', 'Education'], subSectors: ['Civil society strengthening', 'Women empowerment', 'Accountability'],
    countries: ['Multi-country', 'Nigeria', 'India', 'Mexico'], applicantTypes: ['International NGO', 'Local / National NGO', 'Community-based organisation'],
    amountMin: 50000, amountMax: 300000, currency: 'USD', deadline: '2026-04-30', status: 'Open',
    grantType: 'Core / institutional support', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Operational', sourceUrl: 'https://www.fordfoundation.org/work/our-grants/', publicationDate: '2026-01-12', lastVerified: '2026-02-02',
    description: 'Supports organisations advancing social justice and civic participation.',
    tags: ['Social justice', 'Civil society', 'Ford'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Track record in advocacy and community organising.',
    mandatoryDocs: ['Letter of inquiry', 'Proposal', 'Budget', 'Organisational profile'],
    fundingRestrictions: 'Unsolicited proposals rarely funded; invitation preferred.',
    thematicPriorities: ['Social justice', 'Equity', 'Democratic participation']
  },
  {
    id: 'gs-unfpa-11', title: 'Adolescent health and rights', donor: 'UNFPA', initials: 'UF', donorType: 'UN agency',
    donorLink: 'https://www.unfpa.org/', sectors: ['Health', 'Education', 'Protection'], subSectors: ['Maternal & child health', 'Girls education', 'GBV prevention'],
    countries: ['Yemen', 'Multi-country', 'Sudan', 'Somalia'], applicantTypes: ['International NGO', 'Local / National NGO'],
    amountMin: 30000, amountMax: 150000, currency: 'USD', deadline: '2026-03-20', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.unfpa.org/partnerships', publicationDate: '2026-01-18', lastVerified: '2026-02-06',
    description: 'Funds adolescent sexual and reproductive health and rights programmes.',
    tags: ['Adolescent health', 'SRHR', 'UNFPA'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'SRHR programming experience and safeguarding systems.',
    mandatoryDocs: ['Proposal', 'Budget', 'Logframe', 'Safeguarding policy'],
    fundingRestrictions: 'Youth-friendly service delivery standards required.',
    thematicPriorities: ['Adolescent health', 'SRHR', 'Gender equality']
  },
  {
    id: 'gs-afdb-12', title: 'Youth employment and skills development', donor: 'African Development Bank (AfDB)', initials: 'AD', donorType: 'Bilateral development agency',
    donorLink: 'https://www.afdb.org/', sectors: ['Livelihoods', 'Education'], subSectors: ['Vocational training', 'Income generation', 'TVET'],
    countries: ['Kenya', 'Nigeria', 'Ghana', 'Multi-country'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead', 'Academic / research institute'],
    amountMin: 100000, amountMax: 1000000, currency: 'USD', deadline: '2026-09-01', status: 'Upcoming',
    grantType: 'Programme grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.afdb.org/en/projects-and-operations', publicationDate: '2026-02-05', lastVerified: '2026-02-12',
    description: 'Supports youth employment and skills programmes across Africa.',
    tags: ['Youth', 'Employment', 'AfDB'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'TVET or employment programme delivery in Africa.',
    mandatoryDocs: ['Proposal', 'Budget', 'Results framework', 'Sustainability plan'],
    fundingRestrictions: 'Government endorsement may be required.',
    thematicPriorities: ['Youth employment', 'Skills', 'Economic inclusion']
  },
  {
    id: 'gs-who-13', title: 'Health system strengthening in fragile settings', donor: 'World Health Organization (WHO)', initials: 'WH', donorType: 'UN agency',
    donorLink: 'https://www.who.int/', sectors: ['Health'], subSectors: ['Health systems', 'Primary health care'],
    countries: ['Multi-country', 'Yemen', 'Syria', 'Sudan'], applicantTypes: ['International NGO', 'Academic / research institute', 'Consortium lead'],
    amountMin: 100000, amountMax: 500000, currency: 'USD', deadline: '2026-05-25', status: 'Open',
    grantType: 'Research grant', fundingMechanism: 'Direct grant', consortiumRequired: true, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.who.int/', publicationDate: '2026-01-30', lastVerified: '2026-02-11',
    description: 'Funds health system strengthening research and implementation.',
    tags: ['Health systems', 'Research', 'WHO'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Health research and implementation experience.',
    mandatoryDocs: ['Research proposal', 'Budget', 'Ethics clearance', 'MEAL plan'],
    fundingRestrictions: 'Ethics approval required before disbursement.',
    thematicPriorities: ['Health systems', 'Primary care', 'Fragile settings']
  },
  {
    id: 'gs-ifad-14', title: 'Rural development and smallholder agriculture', donor: 'IFAD', initials: 'IF', donorType: 'UN agency',
    donorLink: 'https://www.ifad.org/', sectors: ['Livelihoods', 'Climate & Environment'], subSectors: ['Agriculture', 'Income generation', 'Adaptation'],
    countries: ['Multi-country', 'Kenya', 'Ethiopia', 'Bangladesh'], applicantTypes: ['International NGO', 'Local / National NGO', 'Consortium lead'],
    amountMin: 200000, amountMax: 1500000, currency: 'USD', deadline: '2026-06-30', status: 'Open',
    grantType: 'Programme grant', fundingMechanism: 'Consortium', consortiumRequired: true, localPartnerRequired: true, internationalNgoEligible: true,
    operationalOrProject: 'Project', sourceUrl: 'https://www.ifad.org/en/grants', publicationDate: '2025-12-01', lastVerified: '2026-01-25',
    description: 'Supports rural development and smallholder agriculture programmes.',
    tags: ['Rural development', 'Agriculture', 'IFAD'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Rural development and agricultural value chain experience.',
    mandatoryDocs: ['Proposal', 'Budget', 'Logframe', 'Gender assessment'],
    fundingRestrictions: 'Government alignment required.',
    thematicPriorities: ['Rural development', 'Food security', 'Climate adaptation']
  },
  {
    id: 'gs-hrf-15', title: 'Human rights and civic space', donor: 'Open Society Foundations', initials: 'OS', donorType: 'International foundation',
    donorLink: 'https://www.opensocietyfoundations.org/', sectors: ['Governance', 'Protection'], subSectors: ['Civil society strengthening', 'Legal aid', 'Accountability'],
    countries: ['Multi-country', 'Kenya', 'Nigeria', 'Ukraine'], applicantTypes: ['International NGO', 'Local / National NGO', 'Community-based organisation'],
    amountMin: 25000, amountMax: 200000, currency: 'USD', deadline: '2026-04-10', status: 'Open',
    grantType: 'Project grant', fundingMechanism: 'Direct grant', consortiumRequired: false, localPartnerRequired: false, internationalNgoEligible: true,
    operationalOrProject: 'Operational', sourceUrl: 'https://www.opensocietyfoundations.org/grants', publicationDate: '2026-01-08', lastVerified: '2026-02-03',
    description: 'Supports human rights defenders and civic space initiatives.',
    tags: ['Human rights', 'Civic space', 'OSF'], note: 'SAMPLE RECORD — NOT A LIVE CALL',
    requiredExperience: 'Human rights advocacy and protection experience.',
    mandatoryDocs: ['Proposal', 'Budget', 'Organisational profile'],
    fundingRestrictions: 'Political activity restrictions apply.',
    thematicPriorities: ['Human rights', 'Civic space', 'Accountability']
  }
];

/* ---------- state ---------- */
function gsState() {
  try { return JSON.parse(localStorage.getItem(GS_STORAGE_KEY) || '{}'); } catch { return {}; }
}
function gsSave(state) { localStorage.setItem(GS_STORAGE_KEY, JSON.stringify(state)); }
function gsSaved() { try { return JSON.parse(localStorage.getItem(GS_SAVED_KEY) || '[]'); } catch { return []; } }
function gsSaveSaved(list) { localStorage.setItem(GS_SAVED_KEY, JSON.stringify(list)); }
function gsSearches() { try { return JSON.parse(localStorage.getItem(GS_SEARCHES_KEY) || '[]'); } catch { return []; } }
function gsSaveSearches(list) { localStorage.setItem(GS_SEARCHES_KEY, JSON.stringify(list)); }

function gsFilters() {
  const s = gsState();
  const merged = Object.assign({
    q: '', countries: [], sectors: [], subSectors: [], donors: [], applicantTypes: [],
    implCountries: [], amountMin: '', amountMax: '', deadlineFrom: '', deadlineTo: '',
    statuses: ['Open', 'Upcoming'], grantTypes: [], mechanisms: [],
    localPartner: 'any', intlNgo: 'any', consortium: 'any', opType: 'any',
    orgMatch: true
  }, s.filters || {});
  merged.orgMatch = (s.filters && s.filters.orgMatch) !== false;
  return merged;
}
// guard: orgMatch may be stored as undefined in older saves
function gsOrgMatchOn() { return gsFilters().orgMatch !== false; }
function gsSetFilters(f) { const s = gsState(); s.filters = f; gsSave(s); }

let gsCompare = new Set(gsState().compare || []);

function gsOrg() { try { return (typeof orgProfileData === 'function') ? orgProfileData() : {}; } catch { return {}; } }

/* ---------- helpers ---------- */
function gsEsc(v) { return String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function gsNum(v) { const n = Number(String(v || '').replace(/[^0-9.]/g, '')); return Number.isFinite(n) ? n : 0; }
function gsOrgText(org) { return [org.mission, org.sectors, org.countriesAndRegionsOfOperation, org.countriesOfLegalRegistration, org.scopeOfWork, org.populationsServed, org.beneficiaries, org.theoryOfChange, org.strategicPlan, org.fundingWeNeed, org.typesOfFundingWanted, org.whatFundingIsFor, org.registrationsAndCompliance, org.annualBudget, org.largestGrantManaged].filter(Boolean).join(' ').toLowerCase(); }
function gsOrgCountries(org) {
  const txt = [org.countriesAndRegionsOfOperation, org.countriesOfLegalRegistration, org.headquartersCountry].filter(Boolean).join(', ');
  return txt.toLowerCase();
}
function gsOrgSectors(org) {
  return (org.sectors || '').toLowerCase();
}

/* ---------- scoring ---------- */
function gsScore(grant) {
  if (!gsOrgMatchOn()) return { score: null, factors: [] };
  const org = gsOrg();
  const orgText = gsOrgText(org);
  const factors = [];
  let score = 0;

  // Geography (30)
  let geoPts = 0;
  const orgCountryText = gsOrgCountries(org);
  const grantCountries = grant.countries.map(c => c.toLowerCase());
  const geoMatch = grantCountries.some(gc => gc === 'multi-country' || gc === 'global' || orgCountryText.includes(gc));
  if (orgCountryText.trim()) {
    if (geoMatch) { geoPts = 30; factors.push({ label: 'Geography', detail: 'Organisation operates in an eligible country/region.', pts: 30, status: 'match' }); }
    else { geoPts = 0; factors.push({ label: 'Geography', detail: 'No overlap between organisation locations and eligible countries.', pts: 0, status: 'gap' }); }
  } else {
    geoPts = 15; factors.push({ label: 'Geography', detail: 'Organisation locations not recorded; partial score.', pts: 15, status: 'unknown' });
  }
  score += geoPts;

  // Sectors (30)
  let secPts = 0;
  const orgSec = gsOrgSectors(org);
  const matchedSectors = grant.sectors.filter(s => orgSec.includes(s.toLowerCase()) || orgText.includes(s.toLowerCase()));
  if (orgSec.trim()) {
    const ratio = grant.sectors.length ? matchedSectors.length / grant.sectors.length : 0;
    secPts = Math.round(ratio * 30);
    factors.push({ label: 'Thematic sectors', detail: matchedSectors.length ? `Matched: ${matchedSectors.join(', ')}.` : 'No sector overlap recorded.', pts: secPts, status: matchedSectors.length ? 'match' : 'gap' });
  } else {
    secPts = 15; factors.push({ label: 'Thematic sectors', detail: 'Organisation sectors not recorded; partial score.', pts: 15, status: 'unknown' });
  }
  score += secPts;

  // Applicant type (15)
  let appPts = 0;
  const orgType = (org.organizationType || '').toLowerCase();
  const appMatch = grant.applicantTypes.some(a => orgType && a.toLowerCase().includes(orgType.split(' ')[0]));
  if (orgType) {
    if (appMatch) { appPts = 15; factors.push({ label: 'Applicant type', detail: 'Organisation type appears eligible.', pts: 15, status: 'match' }); }
    else { appPts = 5; factors.push({ label: 'Applicant type', detail: 'Applicant eligibility not clearly confirmed; review donor criteria.', pts: 5, status: 'unknown' }); }
  } else {
    appPts = 7; factors.push({ label: 'Applicant type', detail: 'Organisation type not recorded.', pts: 7, status: 'unknown' });
  }
  score += appPts;

  // Grant size fit (15)
  let sizePts = 0;
  const minAbs = gsNum(org.smallestGrantWorthApplyingFor);
  const maxAbs = gsNum(org.largestGrantWeCouldAbsorb);
  if (minAbs || maxAbs) {
    const fitsMin = !minAbs || grant.amountMax >= minAbs;
    const fitsMax = !maxAbs || grant.amountMin <= maxAbs;
    if (fitsMin && fitsMax) { sizePts = 15; factors.push({ label: 'Grant size fit', detail: 'Award range fits organisation absorption capacity.', pts: 15, status: 'match' }); }
    else { sizePts = 5; factors.push({ label: 'Grant size fit', detail: 'Award range may not fit organisation capacity.', pts: 5, status: 'gap' }); }
  } else {
    sizePts = 7; factors.push({ label: 'Grant size fit', detail: 'Absorption capacity not recorded.', pts: 7, status: 'unknown' });
  }
  score += sizePts;

  // Consortium / partnership (10)
  let consPts = 0;
  const openConsortium = (org.openToWorkingInConsortium || '').toLowerCase();
  if (grant.consortiumRequired) {
    if (openConsortium.includes('lead') || openConsortium.includes('partner') || openConsortium.includes('both')) { consPts = 10; factors.push({ label: 'Consortium', detail: 'Organisation open to consortium roles.', pts: 10, status: 'match' }); }
    else { consPts = 3; factors.push({ label: 'Consortium', detail: 'Consortium required; organisation stance not recorded.', pts: 3, status: 'unknown' }); }
  } else {
    consPts = 10; factors.push({ label: 'Consortium', detail: 'No consortium requirement.', pts: 10, status: 'match' });
  }
  score += consPts;

  return { score: Math.min(100, score), factors };
}

/* ---------- eligibility ---------- */
function gsEligibility(grant) {
  if (!gsOrgMatchOn()) return { overall: 'Not assessed', items: [], confirmed: 0, disq: 0 };
  const org = gsOrg();
  const orgText = gsOrgText(org);
  const orgCountries = gsOrgCountries(org);
  const items = [];

  // Country eligibility
  const grantCountries = grant.countries.map(c => c.toLowerCase());
  let countryStatus = 'potential';
  let countryDetail = 'Organisation operating countries not recorded; verify country eligibility.';
  if (orgCountries.trim()) {
    const overlap = grantCountries.some(gc => gc === 'multi-country' || gc === 'global' || orgCountries.includes(gc));
    if (overlap) { countryStatus = 'confirmed'; countryDetail = 'Organisation operates in an eligible country/region.'; }
    else { countryStatus = 'disqualifying'; countryDetail = 'No overlap between organisation locations and eligible countries.'; }
  }
  items.push({ label: 'Country eligibility', status: countryStatus, detail: countryDetail });

  // Applicant type
  let appStatus = 'potential';
  let appDetail = 'Organisation type not recorded; verify applicant eligibility.';
  const orgType = (org.organizationType || '').toLowerCase();
  if (orgType) {
    const match = grant.applicantTypes.some(a => a.toLowerCase().includes(orgType.split(' ')[0]));
    if (match) { appStatus = 'confirmed'; appDetail = 'Organisation type appears eligible.'; }
    else { appStatus = 'disqualifying'; appDetail = 'Organisation type may not be an eligible applicant.'; }
  }
  items.push({ label: 'Applicant eligibility', status: appStatus, detail: appDetail });

  // Thematic
  let themStatus = 'potential';
  let themDetail = 'Organisation sectors not recorded; verify thematic alignment.';
  const orgSec = gsOrgSectors(org);
  if (orgSec.trim()) {
    const matched = grant.sectors.filter(s => orgSec.includes(s.toLowerCase()));
    if (matched.length === grant.sectors.length) { themStatus = 'confirmed'; themDetail = 'All donor sectors matched.'; }
    else if (matched.length > 0) { themStatus = 'potential'; themDetail = `Partial match: ${matched.join(', ')}.`; }
    else { themStatus = 'disqualifying'; themDetail = 'No thematic overlap recorded.'; }
  }
  items.push({ label: 'Thematic priorities', status: themStatus, detail: themDetail });

  // Grant size
  let sizeStatus = 'potential';
  let sizeDetail = 'Absorption capacity not recorded; verify award fit.';
  const minAbs = gsNum(org.smallestGrantWorthApplyingFor);
  const maxAbs = gsNum(org.largestGrantWeCouldAbsorb);
  if (minAbs || maxAbs) {
    const fits = (!minAbs || grant.amountMax >= minAbs) && (!maxAbs || grant.amountMin <= maxAbs);
    if (fits) { sizeStatus = 'confirmed'; sizeDetail = 'Award range fits organisation capacity.'; }
    else { sizeStatus = 'potential'; sizeDetail = 'Award range may not fit capacity; review.'; }
  }
  items.push({ label: 'Award range fit', status: sizeStatus, detail: sizeDetail });

  // Consortium
  let consStatus = 'potential';
  let consDetail = grant.consortiumRequired ? 'Consortium required; verify partnership capacity.' : 'No consortium requirement.';
  if (grant.consortiumRequired) {
    const stance = (org.openToWorkingInConsortium || '').toLowerCase();
    if (stance.includes('lead') || stance.includes('partner') || stance.includes('both')) { consStatus = 'confirmed'; consDetail = 'Organisation open to consortium role.'; }
    else if (stance) { consStatus = 'potential'; consDetail = 'Consortium stance recorded but role unclear.'; }
  } else {
    consStatus = 'confirmed'; consDetail = 'No consortium requirement.';
  }
  items.push({ label: 'Consortium / partnership', status: consStatus, detail: consDetail });

  // Local partner
  let lpStatus = 'potential';
  let lpDetail = grant.localPartnerRequired ? 'Local partner required; verify partnerships.' : 'No local partner requirement.';
  if (grant.localPartnerRequired) {
    const hasLocal = orgText.includes('local partner') || orgText.includes('sub-grant') || (org.projectsDelivered || []).some(p => p.place && !p.place.toLowerCase().includes((org.headquartersCountry || '').toLowerCase()));
    if (hasLocal) { lpStatus = 'confirmed'; lpDetail = 'Local delivery experience indicated.'; }
  } else {
    lpStatus = 'confirmed'; lpDetail = 'No local partner requirement.';
  }
  items.push({ label: 'Local partner requirement', status: lpStatus, detail: lpDetail });

  // Required experience
  items.push({ label: 'Required experience', status: 'potential', detail: grant.requiredExperience });

  // Mandatory docs
  items.push({ label: 'Mandatory documentation', status: 'potential', detail: grant.mandatoryDocs.join(', ') });

  // Funding restrictions
  items.push({ label: 'Funding restrictions', status: 'potential', detail: grant.fundingRestrictions });

  const confirmed = items.filter(i => i.status === 'confirmed').length;
  const disq = items.filter(i => i.status === 'disqualifying').length;
  const overall = disq > 0 ? 'Potentially ineligible' : (confirmed >= 4 ? 'Potentially eligible' : 'Needs review');
  return { overall, items, confirmed, disq };
}

/* ---------- analysis ---------- */
function gsAnalysis(grant) {
  const org = gsOrg();
  const elig = gsEligibility(grant);
  const { score, factors } = gsScore(grant);
  const scoreLabel = score == null ? 'Not assessed (org match disabled)' : (score + '/100 (rule-based)');
  const orgName = org.organizationName || 'your organisation';
  const lines = [];
  lines.push(`# Opportunity analysis: ${grant.title}`);
  lines.push(`Donor: ${grant.donor} (${grant.donorType})`);
  lines.push(`Status: ${grant.status} · Deadline: ${grant.deadline} · Award: ${grant.currency} ${grant.amountMin.toLocaleString()}–${grant.amountMax.toLocaleString()}`);
  lines.push('');
  lines.push('## Opportunity summary');
  lines.push(grant.description);
  lines.push(`Thematic priorities: ${grant.thematicPriorities.join(', ')}.`);
  lines.push('');
  lines.push('## Donor priorities and objectives');
  lines.push(grant.fundingRestrictions ? `Funding restrictions: ${grant.fundingRestrictions}` : 'No specific restrictions recorded.');
  lines.push(`Eligible countries: ${grant.countries.join(', ')}.`);
  lines.push(`Eligible applicants: ${grant.applicantTypes.join(', ')}.`);
  lines.push('');
  lines.push('## Eligibility analysis');
  elig.items.forEach(i => lines.push(`- ${i.label}: ${i.status.toUpperCase()} — ${i.detail}`));
  lines.push(`Overall: ${elig.overall} (${elig.confirmed} confirmed, ${elig.disq} disqualifying).`);
  lines.push('');
  lines.push('## Alignment with organisational strategy');
  lines.push(`Compatibility score: ${scoreLabel}`);
  factors.forEach(f => lines.push(`- ${f.label}: ${f.pts} pts — ${f.detail}`));
  lines.push(`Organisation: ${orgName}. ${org.mission ? 'Mission: ' + org.mission : 'Mission not recorded.'}`);
  lines.push('');
  lines.push('## Potential project concepts');
  grant.thematicPriorities.forEach((t, i) => lines.push(`${i + 1}. ${t} intervention in ${grant.countries.join('/')}, led by ${orgName}, partnering with local actors.`));
  lines.push('');
  lines.push('## Recommended implementation locations');
  lines.push(grant.countries.join(', '));
  lines.push('');
  lines.push('## Funding and partnership considerations');
  lines.push(`Consortium required: ${grant.consortiumRequired ? 'Yes' : 'No'}. Local partner required: ${grant.localPartnerRequired ? 'Yes' : 'No'}. International NGO eligible: ${grant.internationalNgoEligible ? 'Yes' : 'No'}.`);
  lines.push(`Mandatory documentation: ${grant.mandatoryDocs.join(', ')}.`);
  lines.push('');
  lines.push('## Risks and missing information');
  lines.push('- Source is an illustrative sample record; verify against the donor official call.');
  lines.push('- Deadline, eligibility and award size must be confirmed from the official source.');
  if (!org.mission) lines.push('- Organisation mission not recorded; complete Org profile for better matching.');
  if (!org.sectors) lines.push('- Organisation sectors not recorded.');
  if (!org.countriesAndRegionsOfOperation) lines.push('- Organisation operating countries not recorded.');
  lines.push('');
  lines.push('## Link to Proposal Writer');
  lines.push('Use "Open in Proposal Writer" to pre-fill the donor call and start drafting.');
  return lines.join('\n');
}

/* ---------- filtering ---------- */
function gsFiltered() {
  const f = gsFilters();
  return GS_OPPORTUNITIES.filter(g => {
    // text
    const q = (f.q || '').toLowerCase().trim();
    if (q && !`${g.title} ${g.donor} ${g.description} ${g.sectors.join(' ')} ${g.countries.join(' ')} ${g.tags.join(' ')}`.toLowerCase().includes(q)) return false;
    // countries
    if (f.countries && f.countries.length && !f.countries.some(c => g.countries.includes(c))) return false;
    // sectors
    if (f.sectors && f.sectors.length && !f.sectors.some(s => g.sectors.includes(s))) return false;
    // sub-sectors
    if (f.subSectors && f.subSectors.length && !f.subSectors.some(s => g.subSectors.includes(s))) return false;
    // donors
    if (f.donors && f.donors.length && !f.donors.includes(g.donor)) return false;
    // applicant types
    if (f.applicantTypes && f.applicantTypes.length && !f.applicantTypes.some(a => g.applicantTypes.includes(a))) return false;
    // impl countries
    if (f.implCountries && f.implCountries.length && !f.implCountries.some(c => g.countries.includes(c))) return false;
    // amount
    if (f.amountMin !== '' && f.amountMin != null && g.amountMax < Number(f.amountMin)) return false;
    if (f.amountMax !== '' && f.amountMax != null && g.amountMin > Number(f.amountMax)) return false;
    // deadline
    if (f.deadlineFrom && g.deadline < f.deadlineFrom) return false;
    if (f.deadlineTo && g.deadline > f.deadlineTo) return false;
    // status
    if (f.statuses && f.statuses.length && !f.statuses.includes(g.status)) return false;
    // grant type
    if (f.grantTypes && f.grantTypes.length && !f.grantTypes.includes(g.grantType)) return false;
    // mechanism
    if (f.mechanisms && f.mechanisms.length && !f.mechanisms.includes(g.fundingMechanism)) return false;
    // local partner
    if (f.localPartner === 'yes' && !g.localPartnerRequired) return false;
    if (f.localPartner === 'no' && g.localPartnerRequired) return false;
    // intl ngo
    if (f.intlNgo === 'yes' && !g.internationalNgoEligible) return false;
    if (f.intlNgo === 'no' && g.internationalNgoEligible) return false;
    // consortium
    if (f.consortium === 'yes' && !g.consortiumRequired) return false;
    if (f.consortium === 'no' && g.consortiumRequired) return false;
    // op type
    if (f.opType && f.opType !== 'any' && g.operationalOrProject !== f.opType && g.operationalOrProject !== 'Both') return false;
    // eligibility filter (based on gsEligibility overall) — only when org match is on
    if (f.orgMatch !== false && f.eligibility && f.eligibility !== 'any') {
      const e = gsEligibility(g).overall;
      if (f.eligibility === 'eligible' && e !== 'Potentially eligible') return false;
      if (f.eligibility === 'ineligible' && e !== 'Potentially ineligible') return false;
      if (f.eligibility === 'review' && e !== 'Needs review') return false;
    }
    return true;
  });
}

/* ---------- saved / compare ---------- */
function gsIsSaved(id) { return gsSaved().includes(id); }
function gsToggleSave(id) {
  const list = gsSaved();
  const i = list.indexOf(id);
  if (i >= 0) list.splice(i, 1); else list.push(id);
  gsSaveSaved(list);
}
function gsToggleCompare(id) {
  if (gsCompare.has(id)) gsCompare.delete(id); else { if (gsCompare.size >= 4) { alert('Compare up to 4 opportunities.'); return; } gsCompare.add(id); }
  const s = gsState(); s.compare = [...gsCompare]; gsSave(s);
}

/* ---------- rendering ---------- */
function gsMultiSelect(id, options, selected) {
  const sel = selected || [];
  return `<select id="${id}" class="gs-multiselect" multiple size="6">${options.map(o => `<option value="${gsEsc(o)}"${sel.includes(o) ? ' selected' : ''}>${gsEsc(o)}</option>`).join('')}</select>`;
}

// Dropdown (button + multi-select popover) for a filter group.
function gsDropdown(id, title, options, selected) {
  const sel = selected || [];
  const count = sel.length;
  const label = count ? `${title} (${count})` : title;
  return `<div class="gs-dropdown" data-gs-dropdown="${id}">
    <button type="button" class="gs-dropdown-btn" data-gs-dropdown-toggle="${id}">${gsEsc(label)} ▾</button>
    <div class="gs-dropdown-panel" data-gs-dropdown-panel="${id}" hidden>
      ${options.map(o => `<label class="gs-dropdown-item"><input type="checkbox" data-gs-dropdown-cb="${id}" value="${gsEsc(o)}" ${sel.includes(o) ? 'checked' : ''}> ${gsEsc(o)}</label>`).join('')}
    </div>
  </div>`;
}

function gsRenderPage() {
  const f = gsFilters();
  $('#page-grants').innerHTML = `${pageHead('GLOBAL FUNDING OPPORTUNITIES', 'Search global funding opportunities', 'Search donors, sectors, keywords or grants. Rule-based browser tooling only — no live donor feeds are connected; records are illustrative samples. Verify every item against the official source.', `<select id="gsLoadSearch" class="field-control select-control" style="max-width:200px"><option value="">Load saved search…</option></select><button class="btn btn-secondary" id="gsSaveSearchBtn">Save search</button>`)}
    <div class="gs-hero">
      <div class="gs-search-row">
        <span class="search-symbol">⌕</span>
        <input id="gsSearch" class="field-control" placeholder="Search donors, sectors, keywords or grants…" value="${gsEsc(f.q)}" />
        <label class="gs-toggle"><input type="checkbox" id="gsOrgMatch" ${f.orgMatch ? 'checked' : ''}> <span>Match with Organization Profile</span></label>
      </div>
    </div>
    <div class="gs-layout">
      <aside class="gs-filters">
        <div class="gs-filter-group">
          <div class="gs-filter-title">Country / Geography</div>
          ${gsDropdown('gsCountry', 'Country / Geography', GS_COUNTRIES, f.countries)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Sector</div>
          ${gsDropdown('gsSector', 'Sector', GS_SECTORS.map(s => s.name), f.sectors)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Sub-sector</div>
          ${gsDropdown('gsSubSector', 'Sub-sector', [...new Set(GS_SECTORS.flatMap(s => s.subs))], f.subSectors)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Donor / Funding agency</div>
          ${gsDropdown('gsDonor', 'Donor / Funding agency', [...new Set(GS_OPPORTUNITIES.map(g => g.donor))], f.donors)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Eligible applicant type</div>
          ${gsDropdown('gsApplicant', 'Eligible applicant type', GS_APPLICANT_TYPES, f.applicantTypes)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Implementation country</div>
          ${gsDropdown('gsImplCountry', 'Implementation country', GS_COUNTRIES, f.implCountries)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Award range</div>
          <div class="gs-range-row">
            <input id="gsAmountMin" type="number" class="field-control" placeholder="Min" value="${gsEsc(f.amountMin)}" />
            <input id="gsAmountMax" type="number" class="field-control" placeholder="Max" value="${gsEsc(f.amountMax)}" />
          </div>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Deadline</div>
          <div class="gs-range-row">
            <input id="gsDeadlineFrom" type="date" class="field-control" value="${gsEsc(f.deadlineFrom)}" />
            <input id="gsDeadlineTo" type="date" class="field-control" value="${gsEsc(f.deadlineTo)}" />
          </div>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Opportunity status</div>
          <div class="gs-check-row">
            ${GS_STATUSES.map(s => `<label class="gs-check"><input type="checkbox" class="gs-status-cb" value="${s}" ${ (f.statuses||[]).includes(s) ? 'checked' : ''}> ${s}</label>`).join('')}
          </div>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Grant type</div>
          ${gsDropdown('gsGrantType', 'Grant type', GS_GRANT_TYPES, f.grantTypes)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Funding mechanism</div>
          ${gsDropdown('gsMechanism', 'Funding mechanism', GS_FUNDING_MECHANISMS, f.mechanisms)}
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Local partner required</div>
          <select id="gsLocalPartner" class="field-control select-control">
            <option value="any" ${f.localPartner==='any'?'selected':''}>Any</option>
            <option value="yes" ${f.localPartner==='yes'?'selected':''}>Yes</option>
            <option value="no" ${f.localPartner==='no'?'selected':''}>No</option>
          </select>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">International NGO eligible</div>
          <select id="gsIntlNgo" class="field-control select-control">
            <option value="any" ${f.intlNgo==='any'?'selected':''}>Any</option>
            <option value="yes" ${f.intlNgo==='yes'?'selected':''}>Yes</option>
            <option value="no" ${f.intlNgo==='no'?'selected':''}>No</option>
          </select>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Consortium required</div>
          <select id="gsConsortium" class="field-control select-control">
            <option value="any" ${f.consortium==='any'?'selected':''}>Any</option>
            <option value="yes" ${f.consortium==='yes'?'selected':''}>Yes</option>
            <option value="no" ${f.consortium==='no'?'selected':''}>No</option>
          </select>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Operational / project funding</div>
          <select id="gsOpType" class="field-control select-control">
            <option value="any" ${f.opType==='any'?'selected':''}>Any</option>
            <option value="Project" ${f.opType==='Project'?'selected':''}>Project</option>
            <option value="Operational" ${f.opType==='Operational'?'selected':''}>Operational</option>
          </select>
        </div>
        <div class="gs-filter-group">
          <div class="gs-filter-title">Eligibility (rule-based)</div>
          <select id="gsEligibility" class="field-control select-control">
            <option value="any" ${f.eligibility==='any'?'selected':''}>Any</option>
            <option value="eligible" ${f.eligibility==='eligible'?'selected':''}>Potentially eligible</option>
            <option value="review" ${f.eligibility==='review'?'selected':''}>Needs review</option>
            <option value="ineligible" ${f.eligibility==='ineligible'?'selected':''}>Potentially ineligible</option>
          </select>
        </div>
        <div class="gs-filter-actions">
          <button class="btn btn-secondary btn-small" id="gsResetFilters">Reset filters</button>
        </div>
      </aside>
      <main class="gs-results">
        <div class="gs-results-head">
          <div>
            <h3>Search Results</h3>
            <p class="muted" id="gsResultCount"></p>
          </div>
          <div class="gs-view-toggle">
            <button class="btn btn-secondary btn-small" id="gsViewCards">Cards</button>
            <button class="btn btn-secondary btn-small" id="gsViewCompare">Compare shortlist (${gsCompare.size})</button>
            <button class="btn btn-secondary btn-small" id="gsViewSaved">Saved (${gsSaved().length})</button>
            <button class="btn btn-secondary btn-small" id="gsViewDeadlines">Deadlines</button>
          </div>
        </div>
        <div id="gsAlerts"></div>
        <div id="gsResultsBody"></div>
      </main>
    </div>
    <div id="gsModal" class="gs-modal" hidden></div>
    ${sampleNotice()}
  `;

  // saved searches dropdown
  gsBindEvents();
  gsRenderResults();
}

function gsBindEvents() {
  // search
  $('#gsSearch')?.addEventListener('input', e => { const nf = gsFilters(); nf.q = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsOrgMatch')?.addEventListener('change', e => { const nf = gsFilters(); nf.orgMatch = e.target.checked; gsSetFilters(nf); gsRenderResults(); });

  // dropdown multi-selects
  const dropdownMap = {gsCountry:'countries',gsSector:'sectors',gsSubSector:'subSectors',gsDonor:'donors',gsApplicant:'applicantTypes',gsImplCountry:'implCountries',gsGrantType:'grantTypes',gsMechanism:'mechanisms'};
  // toggle panels
  document.querySelectorAll('[data-gs-dropdown-toggle]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.gsDropdownToggle;
      const panel = document.querySelector(`[data-gs-dropdown-panel="${id}"]`);
      if (!panel) return;
      const wasHidden = panel.hidden;
      document.querySelectorAll('.gs-dropdown-panel').forEach(p => { p.hidden = true; });
      panel.hidden = !wasHidden;
    });
  });
  // close on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.gs-dropdown')) {
      document.querySelectorAll('.gs-dropdown-panel').forEach(p => { p.hidden = true; });
    }
  });
  // checkbox changes
  Object.keys(dropdownMap).forEach(id => {
    const key = dropdownMap[id];
    document.querySelectorAll(`[data-gs-dropdown-cb="${id}"]`).forEach(cb => {
      cb.addEventListener('change', () => {
        const nf = gsFilters();
        nf[key] = [...document.querySelectorAll(`[data-gs-dropdown-cb="${id}"]:checked`)].map(c => c.value);
        gsSetFilters(nf); gsRenderResults();
      });
    });
  });
  // amount
  $('#gsAmountMin')?.addEventListener('change', e => { const nf = gsFilters(); nf.amountMin = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsAmountMax')?.addEventListener('change', e => { const nf = gsFilters(); nf.amountMax = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  // deadline
  $('#gsDeadlineFrom')?.addEventListener('change', e => { const nf = gsFilters(); nf.deadlineFrom = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsDeadlineTo')?.addEventListener('change', e => { const nf = gsFilters(); nf.deadlineTo = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  // status
  $$('.gs-status-cb').forEach(cb => cb.addEventListener('change', () => {
    const nf = gsFilters(); nf.statuses = $$('.gs-status-cb:checked').map(c => c.value); gsSetFilters(nf); gsRenderResults();
  }));
  // selects
  $('#gsLocalPartner')?.addEventListener('change', e => { const nf = gsFilters(); nf.localPartner = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsIntlNgo')?.addEventListener('change', e => { const nf = gsFilters(); nf.intlNgo = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsConsortium')?.addEventListener('change', e => { const nf = gsFilters(); nf.consortium = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsOpType')?.addEventListener('change', e => { const nf = gsFilters(); nf.opType = e.target.value; gsSetFilters(nf); gsRenderResults(); });
  $('#gsEligibility')?.addEventListener('change', e => { const nf = gsFilters(); nf.eligibility = e.target.value; gsSetFilters(nf); gsRenderResults(); });

  $('#gsResetFilters')?.addEventListener('click', () => {
    gsSetFilters({ q:'', countries:[], sectors:[], subSectors:[], donors:[], applicantTypes:[], implCountries:[], amountMin:'', amountMax:'', deadlineFrom:'', deadlineTo:'', statuses:['Open','Upcoming'], grantTypes:[], mechanisms:[], localPartner:'any', intlNgo:'any', consortium:'any', opType:'any', orgMatch: gsFilters().orgMatch });
    gsRenderPage();
  });

  // populate saved searches
  const sel = document.getElementById('gsLoadSearch');
  if (sel) {
    const searches = gsSearches();
    sel.innerHTML = '<option value="">Load saved search…</option>' + searches.map(s => `<option value="${gsEsc(s.id)}">${gsEsc(s.name)}</option>`).join('');
    sel.addEventListener('change', () => {
      const s = gsSearches().find(x => x.id === sel.value);
      if (!s) return;
      gsSetFilters(s.filters);
      gsRenderPage();
      toast('Saved search applied.');
    });
  }
  $('#gsSaveSearchBtn')?.addEventListener('click', () => {
    const name = prompt('Name this saved search:');
    if (!name) return;
    const searches = gsSearches();
    searches.unshift({ id: 'ss-' + Date.now(), name, filters: gsFilters(), createdAt: new Date().toISOString() });
    gsSaveSearches(searches);
    toast('Saved search stored in this browser.');
    // refresh dropdown
    const sel2 = document.getElementById('gsLoadSearch');
    if (sel2) sel2.innerHTML = '<option value="">Load saved search…</option>' + gsSearches().map(s => `<option value="${gsEsc(s.id)}">${gsEsc(s.name)}</option>`).join('');
  });

  $('#gsViewCards')?.addEventListener('click', () => gsSetView('cards'));
  $('#gsViewCompare')?.addEventListener('click', () => gsSetView('compare'));
  $('#gsViewSaved')?.addEventListener('click', () => gsSetView('saved'));
  $('#gsViewDeadlines')?.addEventListener('click', () => gsSetView('deadlines'));
}

let gsView = 'cards';
function gsSetView(v) { gsView = v; gsRenderResults(); }

function gsRenderResults() {
  const body = document.getElementById('gsResultsBody');
  const count = document.getElementById('gsResultCount');
  const alerts = document.getElementById('gsAlerts');
  if (!body) return;
  const cmpBtn = document.getElementById('gsViewCompare');
  const savBtn = document.getElementById('gsViewSaved');
  if (cmpBtn) cmpBtn.textContent = `Compare shortlist (${gsCompare.size})`;
  if (savBtn) savBtn.textContent = `Saved (${gsSaved().length})`;
  const list = gsFiltered();
  if (count) count.textContent = `${list.length} opportunit${list.length === 1 ? 'y' : 'ies'} (illustrative samples)`;

  // alerts for saved with upcoming deadlines
  const saved = gsSaved().map(id => GS_OPPORTUNITIES.find(g => g.id === id)).filter(Boolean);
  const soon = saved.filter(g => {
    const d = new Date(g.deadline); const now = new Date(); const diff = (d - now) / 86400000;
    return diff >= 0 && diff <= 14;
  });
  if (alerts) {
    alerts.innerHTML = soon.length ? `<div class="notice-strip"><span>⏰</span><div><strong>Deadline alert:</strong> ${soon.length} saved opportunit${soon.length===1?'y':'ies'} close within 14 days: ${soon.map(g=>gsEsc(g.title)).join('; ')}.</div></div>` : '';
  }

  if (gsView === 'cards') {
    body.innerHTML = list.length ? list.map(g => gsCardHTML(g)).join('') : `<div class="empty-state">No opportunities match these filters. Adjust filters or reset.</div>`;
  } else if (gsView === 'compare') {
    body.innerHTML = gsCompareHTML();
  } else if (gsView === 'saved') {
    body.innerHTML = gsSavedHTML();
  } else if (gsView === 'deadlines') {
    body.innerHTML = gsDeadlinesHTML();
  }
  gsBindCardEvents();
}

function gsStatusBadge(s) {
  const cls = s === 'Open' ? 'status-open' : (s === 'Upcoming' ? 'status-upcoming' : 'status-closed');
  return `<span class="status-pill ${cls}">${gsEsc(s)}</span>`;
}
function gsEligBadge(overall) {
  const cls = overall === 'Potentially eligible' ? 'elig-eligible' : (overall === 'Potentially ineligible' ? 'elig-ineligible' : 'elig-review');
  return `<span class="elig-pill ${cls}">${gsEsc(overall)}</span>`;
}

function gsCardHTML(g) {
  const { score } = gsScore(g);
  const elig = gsEligibility(g);
  const saved = gsIsSaved(g.id);
  const compared = gsCompare.has(g.id);
  return `<article class="gs-card" data-gs-id="${g.id}">
    <div class="gs-card-top">
      <div class="grant-donor"><span class="donor-avatar" style="width:25px;height:25px;flex-basis:25px">${gsEsc(g.initials)}</span>${gsEsc(g.donor)}</div>
      <div class="gs-card-badges">${gsStatusBadge(g.status)} ${gsEligBadge(elig.overall)}</div>
    </div>
    <h3 class="gs-card-title" data-gs-details="${g.id}">${gsEsc(g.title)}</h3>
    <p class="gs-card-desc">${gsEsc(g.description)}</p>
    <div class="tag-row">${g.sectors.map(x=>`<span class="tag">${gsEsc(x)}</span>`).join('')}${g.countries.slice(0,3).map(x=>`<span class="tag">${gsEsc(x)}</span>`).join('')}</div>
    <div class="gs-card-meta">
      <div><span class="gs-meta-label">Award</span><strong>${gsEsc(g.currency)} ${g.amountMin.toLocaleString()}–${g.amountMax.toLocaleString()}</strong></div>
      <div><span class="gs-meta-label">Deadline</span><strong>${gsEsc(g.deadline)}</strong></div>
      <div><span class="gs-meta-label">Fit score</span><strong>${score == null ? '—' : score + '%'}</strong></div>
    </div>
    <div class="gs-card-actions">
      <button class="btn btn-secondary btn-small" data-gs-details="${g.id}">View full details</button>
      <button class="btn btn-secondary btn-small" data-gs-analysis="${g.id}">AI analysis</button>
      <button class="btn btn-secondary btn-small" data-gs-bookmark="${g.id}">${saved ? '★ Saved' : '☆ Bookmark'}</button>
      <button class="btn btn-secondary btn-small" data-gs-compare="${g.id}">${compared ? '✓ In compare' : 'Add to compare'}</button>
      <button class="btn btn-secondary btn-small" data-gs-studio="${g.id}">Open in Proposal Writer</button>
      <a class="btn btn-secondary btn-small" href="${gsEsc(g.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official link ↗</a>
    </div>
    <div class="gs-card-foot muted">Published ${gsEsc(g.publicationDate)} · Last verified ${gsEsc(g.lastVerified)} · Source: ${gsEsc(g.donor)}</div>
  </article>`;
}

function gsBindCardEvents() {
  $$('[data-gs-details]').forEach(b => b.addEventListener('click', () => gsShowDetails(b.dataset.gsDetails)));
  $$('[data-gs-analysis]').forEach(b => b.addEventListener('click', () => gsShowAnalysis(b.dataset.gsAnalysis)));
  $$('[data-gs-bookmark]').forEach(b => b.addEventListener('click', () => { gsToggleSave(b.dataset.gsBookmark); gsRenderResults(); }));
  $$('[data-gs-compare]').forEach(b => b.addEventListener('click', () => { gsToggleCompare(b.dataset.gsCompare); gsRenderResults(); }));
  $$('[data-gs-studio]').forEach(b => b.addEventListener('click', () => gsOpenInStudio(b.dataset.gsStudio)));
  const clearBtn = document.getElementById('gsClearCompare');
  if (clearBtn) clearBtn.addEventListener('click', () => { gsCompare.clear(); const s = gsState(); s.compare = []; gsSave(s); gsRenderResults(); });
}

function gsShowDetails(id) {
  const g = GS_OPPORTUNITIES.find(x => x.id === id);
  if (!g) return;
  const { score, factors } = gsScore(g);
  const elig = gsEligibility(g);
  const modal = document.getElementById('gsModal');
  modal.hidden = false;
  modal.innerHTML = `
    <div class="gs-modal-backdrop" id="gsModalBackdrop"></div>
    <div class="gs-modal-panel">
      <div class="gs-modal-head">
        <div>
          <div class="eyebrow">OPPORTUNITY DETAILS</div>
          <h2>${gsEsc(g.title)}</h2>
          <p class="muted">${gsEsc(g.donor)} · ${gsEsc(g.donorType)}</p>
        </div>
        <button class="icon-btn" id="gsModalClose">×</button>
      </div>
      <div class="gs-modal-body">
        <div class="gs-detail-grid">
          <div><span class="gs-meta-label">Status</span>${gsStatusBadge(g.status)}</div>
          <div><span class="gs-meta-label">Award range</span><strong>${gsEsc(g.currency)} ${g.amountMin.toLocaleString()}–${g.amountMax.toLocaleString()}</strong></div>
          <div><span class="gs-meta-label">Deadline</span><strong>${gsEsc(g.deadline)}</strong></div>
          <div><span class="gs-meta-label">Grant type</span><strong>${gsEsc(g.grantType)}</strong></div>
          <div><span class="gs-meta-label">Funding mechanism</span><strong>${gsEsc(g.fundingMechanism)}</strong></div>
          <div><span class="gs-meta-label">Opportunity type</span><strong>${gsEsc(g.operationalOrProject)} funding</strong></div>
        </div>
        <h4>Description</h4>
        <p>${gsEsc(g.description)}</p>
        <h4>Eligible countries</h4>
        <p>${g.countries.map(gsEsc).join(', ')}</p>
        <h4>Relevant sectors</h4>
        <p>${g.sectors.join(', ')}${g.subSectors.length ? ' — ' + g.subSectors.join(', ') : ''}</p>
        <h4>Eligible applicant types</h4>
        <p>${g.applicantTypes.join(', ')}</p>
        <h4>Thematic priorities</h4>
        <p>${g.thematicPriorities.join(', ')}</p>
        <h4>Required organizational experience</h4>
        <p>${gsEsc(g.requiredExperience)}</p>
        <h4>Consortium / partnership conditions</h4>
        <p>Consortium required: ${g.consortiumRequired ? 'Yes' : 'No'}. Local partner required: ${g.localPartnerRequired ? 'Yes' : 'No'}. International NGO eligible: ${g.internationalNgoEligible ? 'Yes' : 'No'}.</p>
        <h4>Mandatory documentation</h4>
        <p>${g.mandatoryDocs.join(', ')}</p>
        <h4>Funding restrictions</h4>
        <p>${gsEsc(g.fundingRestrictions)}</p>
        <h4>Organizational fit (rule-based)</h4>
        <p><strong>${score == null ? '— (org match disabled)' : score + '%'}</strong></p>
        <ul class="gs-factor-list">${factors.map(f => `<li><strong>${gsEsc(f.label)}</strong>: ${f.pts} pts — ${gsEsc(f.detail)}</li>`).join('')}</ul>
        <h4>Eligibility assessment (rule-based)</h4>
        <p><strong>${gsEsc(elig.overall)}</strong> (${elig.confirmed} confirmed, ${elig.disq} disqualifying)</p>
        <ul class="gs-factor-list">${elig.items.map(i => `<li><span class="elig-pill ${i.status==='confirmed'?'elig-eligible':(i.status==='disqualifying'?'elig-ineligible':'elig-review')}">${gsEsc(i.status)}</span> <strong>${gsEsc(i.label)}</strong>: ${gsEsc(i.detail)}</li>`).join('')}</ul>
        <h4>Source and verification</h4>
        <p>Source URL: <a href="${gsEsc(g.sourceUrl)}" target="_blank" rel="noopener noreferrer">${gsEsc(g.sourceUrl)}</a><br>Published: ${gsEsc(g.publicationDate)} · Last verified: ${gsEsc(g.lastVerified)}.</p>
        <p class="muted">This record is an illustrative sample, not a verified live call. Confirm all details against the official donor source before acting.</p>
      </div>
      <div class="gs-modal-foot">
        <button class="btn btn-secondary" data-gs-analysis="${g.id}">AI analysis</button>
        <button class="btn btn-secondary" data-gs-studio="${g.id}">Open in Proposal Writer</button>
        <a class="btn btn-primary" href="${gsEsc(g.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official application link ↗</a>
      </div>
    </div>`;
  $('#gsModalClose')?.addEventListener('click', gsCloseModal);
  $('#gsModalBackdrop')?.addEventListener('click', gsCloseModal);
  modal.querySelectorAll('[data-gs-analysis]').forEach(b => b.addEventListener('click', () => { gsCloseModal(); gsShowAnalysis(b.dataset.gsAnalysis); }));
  modal.querySelectorAll('[data-gs-studio]').forEach(b => b.addEventListener('click', () => { gsCloseModal(); gsOpenInStudio(b.dataset.gsStudio); }));
}

function gsCloseModal() { const m = document.getElementById('gsModal'); if (m) { m.hidden = true; m.innerHTML = ''; } }

function gsShowAnalysis(id) {
  const g = GS_OPPORTUNITIES.find(x => x.id === id);
  if (!g) return;
  const text = gsAnalysis(g);
  const modal = document.getElementById('gsModal');
  modal.hidden = false;
  modal.innerHTML = `
    <div class="gs-modal-backdrop" id="gsModalBackdrop"></div>
    <div class="gs-modal-panel">
      <div class="gs-modal-head">
        <div><div class="eyebrow">OPPORTUNITY ANALYSIS</div><h2>${gsEsc(g.title)}</h2><p class="muted">Rule-based analysis (no AI model connected). Verify against the official source.</p></div>
        <button class="icon-btn" id="gsModalClose">×</button>
      </div>
      <div class="gs-modal-body"><pre class="gs-analysis-pre">${gsEsc(text)}</pre></div>
      <div class="gs-modal-foot">
        <button class="btn btn-secondary" id="gsCopyAnalysis">Copy analysis</button>
        <button class="btn btn-secondary" data-gs-studio="${g.id}">Open in Proposal Writer</button>
        <button class="btn btn-primary" id="gsCloseAnalysis">Close</button>
      </div>
    </div>`;
  $('#gsModalClose')?.addEventListener('click', gsCloseModal);
  $('#gsModalBackdrop')?.addEventListener('click', gsCloseModal);
  $('#gsCloseAnalysis')?.addEventListener('click', gsCloseModal);
  $('#gsCopyAnalysis')?.addEventListener('click', () => { navigator.clipboard?.writeText(text); toast('Analysis copied.'); });
  modal.querySelectorAll('[data-gs-studio]').forEach(b => b.addEventListener('click', () => { gsCloseModal(); gsOpenInStudio(b.dataset.gsStudio); }));
}

function gsOpenInStudio(id) {
  const g = GS_OPPORTUNITIES.find(x => x.id === id);
  if (!g) return;
  const s = orgEnsureWorkspace();
  s.grant = s.grant || {};
  s.grant.donor = g.donor;
  s.grant.callTitle = g.title;
  s.grant.url = g.sourceUrl;
  s.grant.deadline = g.deadline;
  s.grant.country = g.countries.join(', ');
  s.grant.amount = `${g.currency} ${g.amountMin.toLocaleString()}–${g.amountMax.toLocaleString()}`;
  s.grant.duration = s.grant.duration || '';
  s.grant.priorities = `Donor priorities: ${g.thematicPriorities.join(', ')}. ${g.description} Restrictions: ${g.fundingRestrictions}`;
  s.grant.sourceText = `Eligible countries: ${g.countries.join(', ')}\nEligible applicants: ${g.applicantTypes.join(', ')}\nMandatory docs: ${g.mandatoryDocs.join(', ')}\nRequired experience: ${g.requiredExperience}`;
  // keep legacy flat fields in sync
  s.donor = g.donor; s.callTitle = g.title; s.sourceUrl = g.sourceUrl; s.deadline = g.deadline;
  s.country = g.countries.join(', '); s.amount = s.grant.amount;
  orgSyncFlatFields ? orgSyncFlatFields(s) : null;
  studioSave(s);
  navigate('studio');
  toast('Grant details copied into Proposal Writer. Verify against the official source.');
}

function gsCompareHTML() {
  const ids = [...gsCompare];
  const grants = ids.map(id => GS_OPPORTUNITIES.find(g => g.id === id)).filter(Boolean);
  if (!grants.length) return `<div class="empty-state">No opportunities selected for comparison. Use "Add to compare" on cards.</div>`;
  const rows = [
    ['Title', g => g.title],
    ['Donor', g => g.donor],
    ['Status', g => g.status],
    ['Award range', g => `${g.currency} ${g.amountMin.toLocaleString()}–${g.amountMax.toLocaleString()}`],
    ['Deadline', g => g.deadline],
    ['Eligible countries', g => g.countries.join(', ')],
    ['Sectors', g => g.sectors.join(', ')],
    ['Fit score', g => gsScore(g).score + '%'],
    ['Eligibility', g => gsEligibility(g).overall],
    ['Consortium required', g => g.consortiumRequired ? 'Yes' : 'No'],
    ['Local partner required', g => g.localPartnerRequired ? 'Yes' : 'No'],
  ];
  return `<div class="panel"><div class="panel-head"><div><h3>Compare shortlisted opportunities</h3><p>${grants.length} selected (max 4)</p></div><button class="btn btn-secondary btn-small" id="gsClearCompare">Clear selection</button></div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Attribute</th>${grants.map(g=>`<th>${gsEsc(g.title)}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(([label, fn]) => `<tr><td><strong>${gsEsc(label)}</strong></td>${grants.map(g => `<td>${gsEsc(String(fn(g)))}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div></div>`;
}

function gsSavedHTML() {
  const ids = gsSaved();
  const grants = ids.map(id => GS_OPPORTUNITIES.find(g => g.id === id)).filter(Boolean);
  if (!grants.length) return `<div class="empty-state">No bookmarked opportunities yet. Use ☆ Bookmark on a card.</div>`;
  return `<div class="gs-saved-list">${grants.map(g => `
    <div class="gs-saved-row">
      <div><strong>${gsEsc(g.title)}</strong><span class="muted">${gsEsc(g.donor)} · ${gsEsc(g.currency)} ${g.amountMin.toLocaleString()}–${g.amountMax.toLocaleString()} · ${gsEsc(g.deadline)}</span></div>
      <div class="gs-saved-actions">
        <button class="btn btn-secondary btn-small" data-gs-details="${g.id}">Details</button>
        <button class="btn btn-secondary btn-small" data-gs-studio="${g.id}">Open in studio</button>
        <button class="btn btn-secondary btn-small" data-gs-bookmark="${g.id}">Remove</button>
      </div>
    </div>`).join('')}</div>`;
}

function gsDeadlinesHTML() {
  const saved = gsSaved().map(id => GS_OPPORTUNITIES.find(g => g.id === id)).filter(Boolean);
  const all = saved.length ? saved : GS_OPPORTUNITIES;
  const sorted = [...all].sort((a, b) => a.deadline.localeCompare(b.deadline));
  return `<div class="panel"><div class="panel-head"><div><h3>Deadline tracking</h3><p>${saved.length ? 'Bookmarked opportunities' : 'All opportunities (bookmark to track)'}</p></div></div>
    <div class="table-wrap"><table class="data-table"><thead><tr><th>Opportunity</th><th>Donor</th><th>Deadline</th><th>Status</th><th>Days left</th></tr></thead><tbody>
      ${sorted.map(g => {
        const diff = Math.ceil((new Date(g.deadline) - new Date()) / 86400000);
        return `<tr><td>${gsEsc(g.title)}</td><td>${gsEsc(g.donor)}</td><td>${gsEsc(g.deadline)}</td><td>${gsStatusBadge(g.status)}</td><td>${diff >= 0 ? diff : 'Passed'}</td></tr>`;
      }).join('')}
    </tbody></table></div></div>`;
}

// override page render
window.renderGrantPage = gsRenderPage;
window.renderGrants = function() { /* legacy no-op; new page handles its own */ };


// styles injection (minimal) — rely on grant-search.css
