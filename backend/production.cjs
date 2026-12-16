'use strict';
// Production-only checkout. No customer ZIPs, credentials or payment data in git.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {pipeline}=require('node:stream/promises');
const ACCOUNT='acct_1UnC0ACHLflCsYNH';
const PRODUCTS=Object.freeze({
  "deco-wallpaper": {
    "id": "deco-wallpaper",
    "name": "Art Deco Wallpaper",
    "price": "price_1UnDUYCHLflCsYNHTCEGq6YU",
    "amount": 1800,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      }
    ]
  },
  "london": {
    "id": "london",
    "name": "Historic London Storefronts",
    "price": "price_1UnEP6CHLflCsYNHvsGL9kAs",
    "amount": 2200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7oQ",
        "filename": "Stagefold_London_Storefronts_V2.zip",
        "size": 55651335
      }
    ]
  },
  "gold": {
    "id": "gold",
    "name": "Gold Acanthus Ornaments",
    "price": "price_1UnEPHCHLflCsYNHw2Xelwv6",
    "amount": 1500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xA",
        "filename": "Stagefold_20_Individual_Vector_Ornaments (1).zip",
        "size": 6889074
      }
    ]
  },
  "floral": {
    "id": "floral",
    "name": "Botanical Wallpaper",
    "price": "price_1UnEPICHLflCsYNHnAOwzLmJ",
    "amount": 2200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      }
    ]
  },
  "railings": {
    "id": "railings",
    "name": "Art Deco Railings",
    "price": "price_1UnEPKCHLflCsYNH9ORy5rRT",
    "amount": 1800,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7pQ",
        "filename": "Stagefold_Art_Deco_Railings.zip",
        "size": 57891570
      }
    ]
  },
  "lamps": {
    "id": "lamps",
    "name": "Victorian Street Lamps",
    "price": "price_1UnEPMCHLflCsYNHktz1eBCT",
    "amount": 1600,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      }
    ]
  },
  "georgian": {
    "id": "georgian",
    "name": "Georgian Patterns",
    "price": "price_1UnEPNCHLflCsYNHwW2X0pIR",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      }
    ]
  },
  "victorian": {
    "id": "victorian",
    "name": "Victorian Ornament Patterns",
    "price": "price_1UnEPPCHLflCsYNHXOdUT4Nv",
    "amount": 1000,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "deco": {
    "id": "deco",
    "name": "Art Deco Surface Patterns",
    "price": "price_1UnEPQCHLflCsYNHUM70ZKlL",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "ornament": {
    "id": "ornament",
    "name": "Architectural Ornament",
    "price": "price_1UnEPSCHLflCsYNHrvHKPvMV",
    "amount": 1200,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7lQ",
        "filename": "Stagefold_Architectural_Ornament.zip",
        "size": 3721777
      }
    ]
  },
  "textures": {
    "id": "textures",
    "name": "Scenic Textures",
    "price": "price_1UnEPTCHLflCsYNHaXMb6jvb",
    "amount": 1400,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7mg",
        "filename": "Stagefold_Scenic_Textures.zip",
        "size": 33588891
      }
    ]
  },
  "marble": {
    "id": "marble",
    "name": "Deep Teal Marble",
    "price": "price_1UnEPVCHLflCsYNH69zBEIMH",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xQ",
        "filename": "Moody Deep Teal Marbled Texture.png",
        "size": 2185189
      }
    ]
  },
  "frame": {
    "id": "frame",
    "name": "Antique Gold Double-Ring Frame",
    "price": "price_1UnEPWCHLflCsYNHMKM5cLcf",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      }
    ]
  },
  "crest": {
    "id": "crest",
    "name": "Antique Gold Acanthus Crest",
    "price": "price_1UnEPYCHLflCsYNHCzRRjggx",
    "amount": 500,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "sample": {
    "id": "sample",
    "name": "Free Stagefold Sample",
    "price": "price_1UnEPaCHLflCsYNHUJd0kDKk",
    "amount": 0,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jg",
        "filename": "Stagefold_Free_Sample.zip",
        "size": 393301
      }
    ]
  },
  "deco-bundle": {
    "id": "deco-bundle",
    "name": "The Art Deco Edit",
    "price": "price_1UnEPcCHLflCsYNHpYtBJ11Q",
    "amount": 3700,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7pQ",
        "filename": "Stagefold_Art_Deco_Railings.zip",
        "size": 57891570
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  },
  "victorian-bundle": {
    "id": "victorian-bundle",
    "name": "The Victorian Streetscape",
    "price": "price_1UnEPdCHLflCsYNH6gqRREW9",
    "amount": 3900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7oQ",
        "filename": "Stagefold_London_Storefronts_V2.zip",
        "size": 55651335
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7ow",
        "filename": "Stagefold_Victorian_Street_Lamps.zip",
        "size": 29118206
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      }
    ]
  },
  "metal-bundle": {
    "id": "metal-bundle",
    "name": "The Gilded Details",
    "price": "price_1UnEPfCHLflCsYNHfJgoasYZ",
    "amount": 2900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xA",
        "filename": "Stagefold_20_Individual_Vector_Ornaments (1).zip",
        "size": 6889074
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7pQ",
        "filename": "Stagefold_Art_Deco_Railings.zip",
        "size": 57891570
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xg",
        "filename": "Antique Gold Double-Ring Frame.png",
        "size": 760927
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7xw",
        "filename": "Antique Gold Acanthus Crest.png",
        "size": 2225401
      }
    ]
  },
  "wallpaper-bundle": {
    "id": "wallpaper-bundle",
    "name": "The Wallpaper Library",
    "price": "price_1UnEPhCHLflCsYNHSdZfdu4U",
    "amount": 4900,
    "currency": "usd",
    "files": [
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7rQ",
        "filename": "Stagefold_Art_Deco_Wallpaper_V3.zip",
        "size": 180760100
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70w",
        "filename": "Stagefold_Floral_Wallpaper_Part_1.zip",
        "size": 141193865
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA70g",
        "filename": "Stagefold_Floral_Wallpaper_Part_2.zip",
        "size": 124120189
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kw",
        "filename": "Stagefold_Georgian.zip",
        "size": 7655695
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7jQ",
        "filename": "Stagefold_Victorian_Ornament_Product.zip",
        "size": 5407520
      },
      {
        "file": "id:PVbe0j3d8MEAAAAAAAA7kg",
        "filename": "Stagefold_Art_Deco.zip",
        "size": 3369484
      }
    ]
  }
});
const uniqueFiles=items=>[...new Map(items.flatMap(p=>p.files).map(f=>[f.file,f])).values()];
const itemsFor=ids=>Array.isArray(ids)&&ids.length>0&&ids.length<=19&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&Object.hasOwn(PRODUCTS,id))?ids.map(id=>PRODUCTS[id]):null;
const total=items=>items.reduce((n,p)=>n+p.amount,0);
const safeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const maxAge=7*86400;
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const cookie=req=>(req.headers.cookie||'').match(/(?:^|;\s*)sf_prod=([a-f0-9]{64})(?:;|$)/)?.[1];
const validSession=s=>/^cs_live_[a-zA-Z0-9]+$/.test(s||'');
const origin=(process.env.PUBLIC_ORIGIN||'').replace(/\/$/,'');
const key=process.env.STRIPE_SECRET_KEY||'';
const configured=()=>/^(sk|rk)_live_/.test(key)&&/^https:\/\/[a-z0-9.-]+$/.test(origin)&&Boolean(process.env.DROPBOX_APP_KEY&&process.env.DROPBOX_APP_SECRET&&process.env.DROPBOX_REFRESH_TOKEN);
const enabled=()=>configured()&&process.env.CHECKOUT_ENABLED==='true';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function json(res,status,value){res.writeHead(status,{...headers,'Content-Type':'application/json'});res.end(JSON.stringify(value))}
function page(res,status,body){res.writeHead(status,{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'"});res.end('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Stagefold checkout</title><body style="background:#f5efe3;color:#153c3d;font:18px Georgia;padding:8vw">'+body+'</body>')}
// Retry only transient upstream failures; never retry a rejected authorization or changed file.
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function upstream(label,url,options,retry=true){
 for(let attempt=0;attempt<(retry?3:1);attempt++){
  let response;
  try{response=await fetch(url,{...options,signal:AbortSignal.timeout(options.timeoutMs||15000)})}
  catch(e){console.warn('Stagefold upstream '+label+' transport failure; attempt '+(attempt+1)+'; '+(e.name==='TimeoutError'?'timeout':'network'));if(!retry||attempt===2)throw Error(label+' transport failure');await pause(350*(attempt+1));continue}
  if(retry&&(response.status===429||response.status>=500)&&attempt<2){console.warn('Stagefold upstream '+label+' HTTP '+response.status+'; retry '+(attempt+1));await response.body?.cancel().catch(()=>{});await pause(Math.min(3000,Math.max(350*(attempt+1),Number(response.headers.get('retry-after')||0)*1000||0)));continue}
  return response
 }
 throw Error(label+' transport failure')
}
async function stripe(method,route,form,idempotency){const h={Authorization:'Bearer '+key,'Stripe-Version':'2026-09-30.endive'};if(form)h['Content-Type']='application/x-www-form-urlencoded';if(idempotency)h['Idempotency-Key']=idempotency;const r=await upstream('Stripe '+(route.includes('/line_items')?'line items':route.startsWith('checkout/sessions')?'checkout session':route.startsWith('prices/')?'price':'account'),'https://api.stripe.com/v1/'+route,{method,headers:h,body:form,timeoutMs:12000},method==='GET'||Boolean(idempotency));const d=await r.json();if(!r.ok)throw Error('Stripe request failed: '+r.status);return d}
async function dropboxToken(){const r=await upstream('Dropbox token','https://api.dropboxapi.com/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(process.env.DROPBOX_APP_KEY+':'+process.env.DROPBOX_APP_SECRET).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:process.env.DROPBOX_REFRESH_TOKEN}),timeoutMs:12000});const d=await r.json();if(!r.ok||!d.access_token)throw Error('Dropbox token exchange failed HTTP '+r.status);return d.access_token}
async function checkFile(f,token){token=token||await dropboxToken();const r=await upstream('Dropbox metadata','https://api.dropboxapi.com/2/files/get_metadata',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({path:f.file}),timeoutMs:12000});const d=await r.json();if(!r.ok)throw Error('Dropbox metadata failed HTTP '+r.status);if(d['.tag']!=='file'||d.id!==f.file||d.size!==f.size||d.name!==f.filename)throw Error('Delivery file mismatch');return token}
async function checkFiles(files){const token=await dropboxToken();await Promise.all(files.map(f=>checkFile(f,token)));return token}
async function preflight(items,call=stripe,storage=checkFiles){const [a,prices]=await Promise.all([call('GET','account'),Promise.all(items.map(p=>call('GET','prices/'+p.price))),storage(uniqueFiles(items))]);if(a.id!==ACCOUNT||a.charges_enabled!==true||prices.some((p,i)=>p.id!==items[i].price||p.active!==true||p.livemode!==true||p.type!=='one_time'||p.unit_amount!==items[i].amount||p.currency!=='usd'))throw Error('Stripe configuration mismatch');return true}
function sessionItems(s,browser){const items=itemsFor(s?.metadata?.items?.split(','));return browser&&items&&validSession(s.id)&&s.livemode===true&&s.mode==='payment'&&s.metadata?.store==='stagefold-production-v2'&&s.metadata?.browser===hash(browser)&&s.amount_total===total(items)&&s.currency==='usd'?items:null}
function paid(s,lines,browser){const items=sessionItems(s,browser);if(!items||s.status!=='complete'||!Number.isInteger(s.created)||s.created>Math.floor(Date.now()/1000)+60||Date.now()/1000-s.created>maxAge)return null;
const amount=total(items),pi=s.payment_intent,c=pi?.latest_charge;
if(amount===0?s.payment_status!=='no_payment_required':!(s.payment_status==='paid'&&pi?.status==='succeeded'&&pi.amount_received===amount&&pi.currency==='usd'&&c?.paid===true&&c.refunded===false&&c.amount_refunded===0&&c.disputed===false))return null;
if(lines?.has_more!==false||lines.data?.length!==items.length||!items.every(p=>lines.data.filter(l=>l.price?.id===p.price&&l.quantity===1&&l.amount_total===p.amount).length===1))return null;return items}
async function verify(id,browser,call=stripe){if(!validSession(id)||!browser)return null;try{const [s,lines]=await Promise.all([call('GET','checkout/sessions/'+encodeURIComponent(id)+'?expand[]=payment_intent.latest_charge'),call('GET','checkout/sessions/'+encodeURIComponent(id)+'/line_items?limit=100')]);return paid(s,lines,browser)}catch(e){if(e.message==='Stripe request failed: 404')return null;throw e}}
function checkoutForm(browser,items){const f=new URLSearchParams({mode:'payment',success_url:origin+'/checkout/return?session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/', 'metadata[store]':'stagefold-production-v2','metadata[browser]':hash(browser),'metadata[items]':items.map(p=>p.id).join(','),'allowed_payment_method_types[0]':'card','automatic_tax[enabled]':'false','adaptive_pricing[enabled]':'false'});items.forEach((p,i)=>{f.set('line_items['+i+'][price]',p.price);f.set('line_items['+i+'][quantity]','1')});return f}
async function openFile(f,token){const r=await upstream('Dropbox download','https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file})},timeoutMs:300000});if(!r.ok||!r.body)throw Error('Dropbox download failed HTTP '+r.status);const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.size!==f.size||meta.name!==f.filename){await r.body.cancel();throw Error('Wrong delivery file')}return r.body}
async function readBody(req){let n=0;const chunks=[];for await(const c of req){n+=c.length;if(n>8192)throw Error('Too large');chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString())}
const rate=new Map();function allowed(ip){const now=Date.now();for(const [k,v] of rate)if(v.until<now)rate.delete(k);const v=rate.get(ip)||{n:0,until:now+60000};v.n++;rate.set(ip,v);return v.n<=15}
function validCart(d){return d&&itemsFor(d.ids)&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(d.requestId||'')}
function storefront(){const raw=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace("${live?'Continue to checkout':'Checkout coming soon'} ↗",'Checkout').replace("${live?'Taxes may apply at checkout.':'Preview only. No payments or downloads are available yet.'}",'USD · digital downloads after verified checkout.');const script='<script>catalog=SEED;bag=bag.filter(id=>catalog.some(p=>p.id===id));save("sf-bag",bag);const originalCart=cart;cart=function(){originalCart();const b=$("checkout");if(b){b.textContent="Checkout";const p=b.parentElement.querySelector("p.muted");if(p)p.textContent="USD · digital downloads after verified checkout."}};$("cartBtn").onclick=cart;checkout=async function(){const msg=$("checkoutMessage"),b=$("checkout");b.disabled=true;try{const requestId=crypto.randomUUID();const r=await fetch("/api/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids:bag,requestId})});const d=await r.json();if(!r.ok)throw Error(d.error);location.assign(d.url)}catch(e){msg.textContent=e.message;b.disabled=false}};const owner=$("adminBtn");if(owner)owner.style.display="none";$("demoBanner").textContent='+JSON.stringify(enabled()?'Secure Stripe checkout · instant digital delivery.':'Checkout is temporarily closed.')+';initFilters();render();</script>';return raw.replace('</body>',script+'</body>')}
function makeServer(deps={}){const call=deps.stripe||stripe,storage=deps.checkFiles||checkFiles,download=deps.openFile||openFile,isEnabled=deps.enabled||enabled,isConfigured=deps.configured||configured;
return http.createServer(async(req,res)=>{let stage='request';try{const u=new URL(req.url,'http://localhost'),browser=cookie(req);
if(req.method==='GET'&&u.pathname==='/healthz')return json(res,200,{status:'ok',mode:'production',configurationPresent:isConfigured(),checkoutEnabled:isEnabled()});
if(req.method==='GET'&&u.pathname==='/'){const h={...headers,'Content-Type':'text/html; charset=utf-8'};if(!browser)h['Set-Cookie']='sf_prod='+crypto.randomBytes(32).toString('hex')+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800';res.writeHead(200,h);return res.end(storefront())}
if(req.method==='POST'&&u.pathname==='/api/checkout'){
if(!isEnabled())return json(res,503,{error:'Checkout is not open yet.'});
if(req.headers.origin!==origin||!browser)return json(res,403,{error:'Open the Stagefold storefront first.'});
if(!allowed(browser))return json(res,429,{error:'Please try again later.'});
let d;try{d=await readBody(req)}catch{return json(res,400,{error:'Invalid request.'})}
if(!validCart(d))return json(res,400,{error:'Invalid cart.'});
const items=itemsFor(d.ids);
// A standalone free sample does not require a Stripe session. Mixed carts remain paid checkout.
if(items.length===1&&items[0].id==='sample'&&items[0].amount===0)return json(res,200,{url:'/free-sample'});
await preflight(items,call,storage);
const s=await call('POST','checkout/sessions',checkoutForm(browser,items),'sf-prod-'+hash(browser+':'+d.requestId+':'+d.ids.join(',')));
if(!sessionItems(s,browser)||typeof s.url!=='string'||!s.url.startsWith('https://checkout.stripe.com/'))throw Error('Invalid checkout session');
res.setHeader('Set-Cookie','sf_prod='+browser+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800');return json(res,200,{url:s.url})}
if(req.method==='GET'&&u.pathname==='/free-sample'){
// Only this explicitly public zero-price asset is eligible; never accept a product or file identifier.
if(!isConfigured())return json(res,503,{error:'Free sample temporarily unavailable.'});
if(!allowed('free:'+String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',').pop().trim()))return json(res,429,{error:'Please try again later.'});
const f=PRODUCTS.sample.files[0],token=await storage([f]),body=await download(f,token);
res.writeHead(200,{...headers,'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+f.filename+'"','Content-Length':String(f.size)});await pipeline(Readable.fromWeb(body),res);return}
if(req.method==='GET'&&u.pathname==='/checkout/return'){
const id=u.searchParams.get('session_id'),items=isConfigured()&&await verify(id,browser,call);if(!items){console.warn("Stagefold checkout return verification rejected; browser cookie present="+Boolean(browser)+"; session format valid="+validSession(id));return page(res,403,'<h1>Payment not verified</h1><p>Use the same browser in which you started checkout. If payment is pending, reload this page after confirmation. Download access lasts seven days from checkout.</p><a href="/">Return to Stagefold</a>');}
return page(res,200,'<h1>Order verified</h1><p>Your files are ready. Keep this page in the browser used to purchase. Downloads are available for seven days from checkout.</p><ul>'+uniqueFiles(items).map((f,i)=>'<li><a href="/download?session_id='+encodeURIComponent(id)+'&amp;file='+i+'">'+safeHtml(f.filename)+' ('+(f.size/1e6).toFixed(2)+' MB)</a></li>').join('')+'</ul><a href="/">Return to Stagefold</a>')}
if(req.method==='GET'&&u.pathname==='/download'){
stage='paid download verification';const id=u.searchParams.get('session_id'),items=isConfigured()&&await verify(id,browser,call);if(!items)return json(res,403,{error:'Payment or browser authorization not verified.'});
const index=u.searchParams.get('file');if(!/^(0|[1-9][0-9]*)$/.test(index||''))return json(res,404,{error:'File not found.'});const f=uniqueFiles(items)[Number(index)];if(!f)return json(res,404,{error:'File not found.'});
stage='paid download metadata';const token=await storage([f]);stage='paid download content';const body=await download(f,token);
res.writeHead(200,{...headers,'Content-Type':f.filename.endsWith('.png')?'image/png':'application/zip','Content-Disposition':'attachment; filename="'+f.filename+'"','Content-Length':String(f.size)});await pipeline(Readable.fromWeb(body),res);return}
return json(res,404,{error:'Not found.'})
 }catch(e){const reason=/^(Stripe request failed: [0-9]{3}|Dropbox (token exchange|metadata|download) failed HTTP [0-9]{3}|Delivery file mismatch|Wrong delivery file|[A-Za-z ]+ transport failure)$/.test(e.message)?e.message:(e.name==='SyntaxError'?'invalid upstream response':'unexpected error');console.error('Stagefold request failed at '+stage+': '+reason);if(res.headersSent){res.destroy();return}if(stage.startsWith('paid download'))return page(res,502,'<h1>Download temporarily unavailable</h1><p>Your existing order can be retried without making another payment. Go back to your order page and select the download again.</p>');return json(res,502,{error:'Checkout or delivery is temporarily unavailable.'})}})}
async function selfTest(){const assert=require('node:assert/strict'),browser='a'.repeat(64),id='cs_live_mock123',items=itemsFor(['floral','metal-bundle']),amount=total(items),s={id,created:Math.floor(Date.now()/1000),livemode:true,mode:'payment',metadata:{store:'stagefold-production-v2',browser:hash(browser),items:items.map(p=>p.id).join(',')},status:'complete',payment_status:'paid',amount_total:amount,currency:'usd',payment_intent:{status:'succeeded',amount_received:amount,currency:'usd',latest_charge:{paid:true,refunded:false,amount_refunded:0,disputed:false}}},lines={has_more:false,data:items.map(p=>({price:{id:p.price},quantity:1,amount_total:p.amount}))};
assert.equal(Object.keys(PRODUCTS).length,19);assert.equal(uniqueFiles(Object.values(PRODUCTS)).length,16);assert.equal(uniqueFiles(items).length,6);assert(paid(s,lines,browser));assert(!paid(s,lines,'b'.repeat(64)));assert(!paid({...s,payment_status:'unpaid'},lines,browser));assert(!paid({...s,livemode:false},lines,browser));assert(!paid({...s,amount_total:1},lines,browser));assert(!paid({...s,created:s.created-maxAge-1},lines,browser));assert(!paid({...s,payment_intent:{...s.payment_intent,latest_charge:{...s.payment_intent.latest_charge,refunded:true}}},lines,browser));assert(!paid(s,{...lines,data:[{...lines.data[0],price:{id:'wrong'}},lines.data[1]]},browser));
const sample=PRODUCTS.sample;assert(paid({...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null},{has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]},browser));
assert(!validCart({ids:['invalid'],requestId:crypto.randomUUID()}));assert(!validCart({ids:['floral','floral'],requestId:crypto.randomUUID()}));assert(validCart({ids:['floral','metal-bundle'],requestId:crypto.randomUUID()}));assert.equal(checkoutForm(browser,items).get('line_items[1][price]'),items[1].price);
const fake=async(m,p)=>p==='account'?{id:ACCOUNT,charges_enabled:true}:p.startsWith('prices/')?(()=>{const x=Object.values(PRODUCTS).find(x=>x.price===p.slice(7));return{id:x.price,active:true,livemode:true,type:'one_time',unit_amount:x.amount,currency:'usd'}})():p.includes('/line_items')?lines:s;
assert(await preflight(Object.values(PRODUCTS),fake,async()=>true));await assert.rejects(()=>preflight(items,async()=>({id:'wrong'}),async()=>true));assert(await verify(id,browser,fake));assert(!await verify(id,'b'.repeat(64),fake));
const server=makeServer({configured:()=>true,enabled:()=>false,stripe:fake,checkFiles:async()=>true,openFile:async()=>{throw Error('No real files in mocked test')}});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{const base='http://127.0.0.1:'+server.address().port,headers={cookie:'sf_prod='+browser};assert.equal((await fetch(base+'/api/checkout',{method:'POST'})).status,503);assert.equal((await fetch(base+'/download?session_id='+id+'&file=0')).status,403);const ret=await fetch(base+'/checkout/return?session_id='+id,{headers});assert.equal(ret.status,200);assert((await ret.text()).includes('Stagefold_Floral_Wallpaper_Part_2.zip'));assert.equal((await fetch(base+'/checkout/return?session_id='+id,{headers:{cookie:'sf_prod='+'b'.repeat(64)}})).status,403);assert.equal((await fetch(base+'/download?session_id='+id+'&file=999',{headers})).status,404)}finally{await new Promise(r=>server.close(r))}const sampleSession={...s,amount_total:0,metadata:{...s.metadata,items:'sample'},payment_status:'no_payment_required',payment_intent:null};const sampleLines={has_more:false,data:[{price:{id:sample.price},quantity:1,amount_total:0}]};const fixture=Buffer.alloc(sample.files[0].size);fixture.writeUInt32LE(0x04034b50);let reads=0;const fixtureServer=makeServer({configured:()=>true,enabled:()=>false,stripe:async(m,p)=>p.includes('/line_items')?sampleLines:sampleSession,checkFiles:async()=>true,openFile:async(f)=>{assert.equal(f.file,sample.files[0].file);reads++;return new Response(fixture).body}});await new Promise(r=>fixtureServer.listen(0,'127.0.0.1',r));try{const url='http://127.0.0.1:'+fixtureServer.address().port+'/download?session_id='+id+'&file=0';assert.equal((await fetch(url)).status,403);assert.equal(reads,0);const response=await fetch(url,{headers:{cookie:'sf_prod='+browser}});assert.equal(response.status,200);assert.equal(response.headers.get('content-length'),String(fixture.length));assert.deepEqual(Buffer.from(await response.arrayBuffer()),fixture);assert.equal(reads,1);const direct=await fetch('http://127.0.0.1:'+fixtureServer.address().port+'/free-sample?file=999&product=floral');assert.equal(direct.status,200);assert.deepEqual(Buffer.from(await direct.arrayBuffer()),fixture);assert.equal(reads,2)}finally{await new Promise(r=>fixtureServer.close(r))}const originalFetch=globalThis.fetch;try{let attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:attempts===1?503:200})};assert.equal((await upstream('test','https://example.invalid',{})).status,200);assert.equal(attempts,2);attempts=0;globalThis.fetch=async()=>{attempts++;return new Response('',{status:403})};assert.equal((await upstream('test','https://example.invalid',{})).status,403);assert.equal(attempts,1)}finally{globalThis.fetch=originalFetch}console.log('Transient upstream retry and authorization denial tests passed');console.log('Mock authorized download byte-for-byte verified; unauthorized request denied before storage access');console.log('Production checkout mocked security tests passed: 19 prices, 16 files, bundles, free order, paid/unpaid, wrong browser, expired order and invalid file index (no real payments or downloads).')}
async function auditDelivery(){try{const items=Object.values(PRODUCTS);await preflight(items);console.log('Stagefold full catalog startup audit: all 19 live prices and 16 private file metadata records verified');
const token=await dropboxToken();for(const f of uniqueFiles(items)){const r=await fetch('https://content.dropboxapi.com/2/files/download',{method:'POST',headers:{Authorization:'Bearer '+token,'Dropbox-API-Arg':JSON.stringify({path:f.file}),Range:'bytes=0-7'},signal:AbortSignal.timeout(15000)});if(!r.ok||!r.body)throw Error('Dropbox content read failed HTTP '+r.status);try{const meta=JSON.parse(r.headers.get('dropbox-api-result')||'{}');if(meta.id!==f.file||meta.name!==f.filename||meta.size!==f.size)throw Error('File identity mismatch');const reader=r.body.getReader();try{let bytes=Buffer.alloc(0);while(bytes.length<8){const part=await reader.read();if(part.done)break;bytes=Buffer.concat([bytes,Buffer.from(part.value).subarray(0,8-bytes.length)])}if(f.filename.endsWith('.zip')?(bytes.length<4||bytes.readUInt32LE(0)!==0x04034b50):!bytes.equals(Buffer.from([137,80,78,71,13,10,26,10])))throw Error('File signature mismatch');}finally{await reader.cancel()}}finally{if(!r.body.locked)await r.body.cancel()}}
console.log('Stagefold full catalog startup audit: all 16 private file content signatures verified (first eight bytes only)');
const base='http://127.0.0.1:'+(Number(process.env.PORT)||10000);const health=await (await fetch(base+'/healthz')).json();const denial=await fetch(base+'/download?session_id=cs_live_invalid&file=0');console.log('Stagefold running server audit: production checkout enabled='+String(health.checkoutEnabled===true)+'; anonymous download HTTP '+denial.status);
}catch(e){console.error('Stagefold full catalog startup audit failed: '+(/^(Dropbox (token exchange|metadata|content read) failed HTTP [0-9]{3}|Delivery file mismatch|File identity mismatch|File signature mismatch|Stripe configuration mismatch|Stripe request failed: [0-9]{3})$/.test(e.message)?e.message:'network or response error'))}}
if(require.main===module){if(process.argv.includes('--self-test'))selfTest().catch(e=>{console.error(e);process.exitCode=1});else{makeServer().listen(Number(process.env.PORT)||10000,'0.0.0.0');auditDelivery()}}
