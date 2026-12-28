import { readLimited } from './photos.js';

export function validDetails(p) {
  const safe = (s, size) => typeof s === 'string' && s.length <= size &&
    !/^[=+@'-]/.test(s.trim()) && !Array.from(s).some(c => c.charCodeAt(0)<32 && c !== '\n');
  return p && Number.isSafeInteger(p.cents) && p.cents > 0 && p.cents <= 1000000 &&
    safe(p.description,500) && safe(p.allergens,200);
}

const reply = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

export async function handleLibrary(request,env) {
  const test = env.ISOLATED_TEST_BACKEND === true;
  const origin = test ? 'https://test-swirl-girl.jaemcd95.workers.dev' : 'https://swirlgirl.sg';
  if (new URL(request.url).origin !== origin) return reply({error:'Unknown workspace.'},403);
  let command = {action:'libraryRead'};
  if (request.method === 'POST') {
    if (request.headers.get('Origin') !== origin) return reply({error:'Invalid origin.'},403);
    try {
      const {id,previous,details} = JSON.parse(new TextDecoder().decode(await readLimited(request,16000)));
      if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(id) ||
          typeof previous !== 'string' || previous.length > 6000 || !validDetails(details)) throw Error();
      const {cents,description,allergens} = details;
      command = {action:'libraryEdit',id,previous,details:{cents,description,allergens}};
    } catch { return reply({error:'Check the price and text. Avoid formula characters at the start.'},400); }
  } else if (request.method !== 'GET') return reply({error:'Method not allowed.'},405);
  try {
    const response = await fetch(env.ORDER_SHEET_WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...command,environment:test?'test':'production',secret:env.ORDER_WEBHOOK_SECRET}),signal:AbortSignal.timeout(55000)});
    const result = await response.json();
    if (result.conflict) return reply({error:'This item changed or contains a formula. Refresh the library and check Products.'},409);
    if (result.saved && !result.ok) return reply({error:'Saved in Sheets. Retry Save to update the storefront.'},503);
    if (response.ok && result.ok && Array.isArray(result.products)) return reply({products:result.products});
  } catch { /* Never expose webhook errors. */ }
  return reply({error:'Could not confirm the Products sheet. Refresh and check before retrying.'},503);
}
