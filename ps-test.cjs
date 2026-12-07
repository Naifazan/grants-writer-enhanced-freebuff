const { JSDOM, VirtualConsole } = require('/tmp/jt/node_modules/jsdom');
const vc = new VirtualConsole(); const errors = [];
vc.on('jsdomError', e => errors.push(String(e.message || e)));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const dom = await JSDOM.fromURL('http://127.0.0.1:3000/index.html', { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window, d = w.document;
  await new Promise(r => w.addEventListener('load', r, { once: true }));
  w.localStorage.clear();
  const out = {};
  w.navigate('studio');
  await sleep(100);
  out.steps = [...d.querySelectorAll('.proposal-step')].map(e=>e.textContent.trim());
  out.workspaces = PS_WORKSPACES_CHECK(d);
  // fill grant
  const set = (id,val)=>{const el=d.querySelector('#'+id); if(el){el.value=val; el.dispatchEvent(new w.Event('change',{bubbles:true}));}};
  set('psG_donor','UNICEF');
  set('psG_callTitle','Child wellbeing call');
  set('psG_country','Yemen');
  set('psG_amount','50000');
  set('psG_sourceText','Section 1: Problem description (max 500 characters)\nPlease describe the problem.\nWhat are the target groups?\nAttach budget annex.');
  // extract
  [...d.querySelectorAll('[data-ps-tab]')].find(b=>b.dataset.psTab==='structure')?.click();
  await sleep(80);
  d.querySelector('#psExtractStructure')?.click();
  await sleep(80);
  out.structureCount = d.querySelectorAll('[data-ps-structure]').length;
  // budget
  w.navigate?0:0;
  // switch to budget tab
  const btn = [...d.querySelectorAll('[data-ps-tab]')].find(b=>b.dataset.psTab==='budget');
  console.log('BTN', btn);
  btn?.click();
  await sleep(100);
  console.log('ACTIVEHOST', d.querySelector('#psWorkspaceHost')?.innerHTML?.slice(0,200));
  // add line
  const row = d.querySelector('[data-ps-budget]');
  console.log('ROW', row);
  if (row) row.querySelector('[data-ps-bname]').value='Personnel';
  row.querySelector('[data-ps-bqty]').value='2';
  row.querySelector('[data-ps-bunit]').value='1000';
  row.querySelector('[data-ps-bqty]').dispatchEvent(new w.Event('input',{bubbles:true}));
  out.budgetTotal = d.querySelector('#psBudgetTotal')?.textContent;
  // switch to review
  [...d.querySelectorAll('[data-ps-tab]')].find(b=>b.dataset.psTab==='review')?.click();
  await sleep(50);
  d.querySelector('#psBuildDraft')?.click();
  await sleep(50);
  out.draftHas = d.querySelector('#psFinalOutput')?.textContent?.slice(0,60);
  out.errors = errors.filter(e=>!/scrollTo/.test(e));
  console.log(JSON.stringify(out,null,2));
  w.close();
})().catch(e=>{console.error('FAIL',e);process.exit(1);});
function PS_WORKSPACES_CHECK(d){return [...d.querySelectorAll('.proposal-step')].length;}
