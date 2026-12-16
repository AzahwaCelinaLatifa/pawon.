import { randomUUID } from 'node:crypto';
import { rateLimit } from 'express-rate-limit';
import { ApiError } from './identity.js';

const windows = new Map();
export function countEvent(category,limit) {
  if (process.env.NODE_ENV!=='production') return;
  const minute = Math.floor(Date.now()/60000);
  let counter=windows.get(category);
  if (!counter || counter.minute!==minute) {
    counter={minute,count:0};
    windows.set(category,counter);
  }
  counter.count++;
  if (counter.count===limit) console.warn(JSON.stringify({event:'threshold',category,minute,count:limit}));
}

export function transport(app) {
  if (process.env.NODE_ENV!=='production') return;
  const proxy = process.env.VERCEL === '1' ? 1 : process.env.TRUSTED_PROXY_IP;
  if (proxy) app.set('trust proxy',proxy);
  app.use((req,res,next)=>{
    if (!req.secure) return next(new ApiError(400,'Gunakan HTTPS.'));
    next();
  });
}

export function audit(query,business,actor,action) {
  return query('INSERT INTO pawon_private.audit(id,business,actor,action) VALUES ($1,$2,$3,$4) RETURNING id',
    [randomUUID(),business,actor,action]);
}

export function limiter(limit,account=false) {
  return rateLimit({
    windowMs:60000,limit,standardHeaders:'draft-7',legacyHeaders:false,
    ...(account ? {keyGenerator:req=>'user:'+req.user.id} : {}),
    message:{message:'Terlalu banyak permintaan. Silakan tunggu satu menit.'},
  });
}

export function observe(req,res,next) {
  res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
    'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"});
  if (req.secure) res.set('Strict-Transport-Security','max-age=31536000');
  res.on('finish',()=>{
    if (process.env.NODE_ENV !== 'production') return;
    const status = res.statusCode;
    const category = status===429 ? 'rate_limit' : status===401 ? 'session_denied' : status===403 ? 'access_denied' :
      status>=500 ? 'server_error' : 'request';
    countEvent(category,category==='request'?600:category==='server_error'?5:25);
    // Only predefined route patterns, never URLs, headers, request bodies or identities.
    console.info(JSON.stringify({category,status,route:req.route?.path ?? 'api',method:req.method}));
  });
  next();
}
