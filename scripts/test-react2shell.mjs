import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
const base = process.env.RSC_URL || 'http://127.0.0.1:3001';
// Regression guard for the former SCA-001 scenario. The fixture now runs
// next@16.5.3, which patches CVE-2025-66478. The same crafted multipart
// request that made next@15.0.4 evaluate arithmetic during RSC decoding must
// no longer do so: the server-computed product must NOT appear in the response.
const a = randomInt(1000,9999), b = randomInt(1000,9999);
const marker = `/zazzles-rsc-${a*b}`;
const prefix = `throw Object.assign(new Error('NEXT_REDIRECT'), {digest:'NEXT_REDIRECT;replace;/zazzles-rsc-'+(${a}*${b})+';303;'});//`;
const payload = {
  '0': '$1',
  '1': { status:'resolved_model', reason:0, _response:'$4', value:'{"then":"$3:map","0":{"then":"$B3"},"length":1}', then:'$2:then' },
  '2': '$@3', '3': [],
  '4': { _prefix:prefix, _formData:{get:'$3:constructor:constructor'}, _chunks:'$2:_response:_chunks' },
};
const form = new FormData();
for (const [key,value] of Object.entries(payload)) form.append(key,JSON.stringify(value));

// The fixture must be up and serve its normal page (so an absent marker below
// reflects the patch, not a dead server).
const home = await fetch(base, { signal: AbortSignal.timeout(30000) });
assert.equal(home.status, 200, `fixture did not serve its page (HTTP ${home.status})`);

const response=await fetch(base,{method:'POST',headers:{'next-action':'x'},body:form,redirect:'manual',signal:AbortSignal.timeout(30000)});
const body=await response.text();
const evidence=[...response.headers.values()].join('\n')+'\n'+body;
assert.ok(!evidence.includes(marker), `Server-side execution marker ${marker} appeared (HTTP ${response.status}) — the RSC decoder still evaluated the payload.`);
console.log(`PASS: crafted RSC request did not execute on next@16.5.3 (no ${marker}); CVE-2025-66478 remediated.`);
