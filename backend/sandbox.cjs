'use strict';
const http=require('node:http'), fs=require('node:fs'), crypto=require('node:crypto'), path=require('node:path');
const raw=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const match=raw.match(/const SEED=(\[[\s\S]*?\]); const live=false;/);
if(!match)throw new Error('Storefront catalog not found');
const catalog=new Map(JSON.parse(match[1]).map(p=>[p.id,p]));
const key=process.env.STRIPE_SECRET_KEY||'';
const origin=(process.env.PUBLIC_ORIGIN||'').replace(/\/$/,'');
const account='acct_1UnBLhC5nPUIuZTK';
const configured= /^(sk|rk)_test_/.test(key)&&/^https:\/\/[a-z0-9.-]+$/.test(origin);
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const cookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_test=([a-f0-9]{64})(?:;|$)/)?.[1];
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value))}
async function stripe(method,route,form,idempotency){const headers={Authorization:'Bearer '+key,'Stripe-Account':account};if(form)headers['Content-Type']='application/x-www-form-urlencoded';if(idempotency)headers['Idempotency-Key']=idempotency;const r=await fetch('https://api.stripe.com/v1/'+route,{method,headers,body:form,signal:AbortSignal.timeout(20000)});const data=await r.json();if(!r.ok)throw Error('Stripe API returned '+r.status);return data}
const script='<script>const originalCart=cart;cart=function(){originalCart();const b=document.getElementById("checkout");if(b)b.textContent="Test checkout (no real payment) ↗"};checkout=async function(){const msg=document.getElementById("checkoutMessage"),b=document.getElementById("checkout");b.disabled=true;msg.textContent="Opening Stripe sandbox…";try{const ids=[...new Set(bag)].sort();const signature=JSON.stringify(ids);let saved;try{saved=JSON.parse(sessionStorage.getItem("sf-test-request"))}catch{}if(!saved||saved.signature!==signature){saved={signature,id:crypto.randomUUID()};sessionStorage.setItem("sf-test-request",JSON.stringify(saved))}const r=await fetch("/api/test-checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids,requestId:saved.id})});const d=await r.json();if(!r.ok)throw Error(d.error);location.assign(d.url)}catch(e){msg.textContent=e.message;b.disabled=false}};document.getElementById("demoBanner").textContent="SANDBOX PREVIEW — test payments only; no real purchases or asset delivery.";</script>';
const storefront=raw.replace("catalog=safeJSON('sf-preview-catalog',SEED)","catalog=SEED").replace('</body>',script+'</body>');
const rate=new Map();
function allow(ip){const now=Date.now();for(const [k,v] of rate)if(v.until<now)rate.delete(k);const v=rate.get(ip)||{n:0,until:now+60000};v.n++;rate.set(ip,v);return v.n<=12}
async function body(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>8192)throw Error('Request too large');chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString())}
const server=http.createServer(async(req,res)=>{try{
const u=new URL(req.url,'http://localhost');
if(req.method==='GET'&&u.pathname==='/healthz')return json(res,200,{status:'ok',mode:'sandbox',checkoutConfigured:configured});
if(req.method==='GET'&&u.pathname==='/'){const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};if(!cookie(req))headers['Set-Cookie']='sf_test='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400';res.writeHead(200,headers);return res.end(storefront)}
if(req.method==='POST'&&u.pathname==='/api/test-checkout'){
if(!configured)return json(res,503,{error:'Sandbox checkout credentials have not been configured.'});
if(req.headers.origin!==origin||!cookie(req))return json(res,403,{error:'Open the sandbox storefront first.'});
if(!allow(req.socket.remoteAddress))return json(res,429,{error:'Too many test requests. Try again shortly.'});
let data;try{data=await body(req)}catch{return json(res,400,{error:'Invalid request.'})}
if(!Array.isArray(data.ids)||data.ids.length<1||data.ids.length>19||!data.ids.every(x=>typeof x==='string')||!(/^[0-9a-f-]{36}$/i.test(data.requestId||'')))return json(res,400,{error:'Invalid cart.'});
const ids=[...new Set(data.ids)].sort(), items=ids.map(id=>catalog.get(id));
if(items.some(p=>!p||!p.active))return json(res,400,{error:'Unknown product.'});
if(items.some(p=>p.price===0))return json(res,400,{error:'Remove the free sample to test payment. Sample delivery is not configured.'});
const form=new URLSearchParams({mode:'payment',success_url:origin+'/checkout/return?session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/', 'metadata[store]':'stagefold-sandbox','metadata[browser]':hash(cookie(req)),'metadata[items]':ids.join(',')});
items.forEach((p,i)=>{const prefix='line_items['+i+']';form.set(prefix+'[price_data][currency]','usd');form.set(prefix+'[price_data][unit_amount]',String(Math.round(p.price*100)));form.set(prefix+'[price_data][product_data][name]',p.name);form.set(prefix+'[quantity]','1')});
const a=await stripe('GET','account');if(a.id!==account)throw Error('Wrong Stripe account');
const s=await stripe('POST','checkout/sessions',form,'sf-test-'+hash(cookie(req)+':'+data.requestId+':'+ids.join(',')));
if(s.livemode!==false||typeof s.url!=='string'||!s.url.startsWith('https://checkout.stripe.com/'))throw Error('Invalid sandbox session');
return json(res,200,{url:s.url})
}
if(req.method==='GET'&&u.pathname==='/checkout/return'){
if(!configured||!cookie(req)||!/^cs_test_[a-zA-Z0-9]+$/.test(u.searchParams.get('session_id')||''))return json(res,404,{error:'Test session unavailable.'});
const s=await stripe('GET','checkout/sessions/'+encodeURIComponent(u.searchParams.get('session_id')));
if(s.livemode!==false||s.metadata?.store!=='stagefold-sandbox'||s.metadata?.browser!==hash(cookie(req)))return json(res,404,{error:'Test session unavailable.'});
const paid=s.payment_status==='paid';res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});return res.end('<!doctype html><meta name="viewport" content="width=device-width"><title>Stagefold test checkout</title><body style="background:#f5efe3;color:#153c3d;font:18px Georgia;padding:8vw"><h1>'+(paid?'Sandbox payment verified':'Sandbox payment not yet confirmed')+'</h1><p>No real charge or digital delivery occurred. This is a test environment.</p><a href="/">Return to Stagefold</a></body>')
}
return json(res,404,{error:'Not found.'})
}catch(e){return json(res,502,{error:'Sandbox request failed. Check server configuration and Stripe permissions.'})}});
server.listen(Number(process.env.PORT)||10000,'0.0.0.0');
