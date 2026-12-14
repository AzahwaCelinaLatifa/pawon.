import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supabaseIdentity } from '../src/identity.js';

test('identitas berasal dari Auth dan hanya email terverifikasi dapat masuk',async t=>{
  process.env.SUPABASE_URL='https://auth.example.test';
  process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_synthetic';
  const user={id:'synthetic-id',email:'Anggota@Example.Test',user_metadata:{name:'Anggota',role:'owner'}};
  let status=200;
  const fake=t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.equal(url.href,'https://auth.example.test/auth/v1/user');
    assert.equal(options.redirect,'error');
    return Response.json(user,{status});
  });
  const identify=supabaseIdentity();
  await assert.rejects(identify(),{status:401});
  assert.equal(fake.mock.callCount(),0);
  await assert.rejects(identify('Bearer synthetic'),{status:403});
  user.email_confirmed_at='2026-12-13T00:00:00Z';
  assert.deepEqual(await identify('Bearer synthetic'),{id:'synthetic-id',email:'anggota@example.test',name:'Anggota'});
  status=401;
  await assert.rejects(identify('Bearer synthetic'),{status:401});
  status=503;
  await assert.rejects(identify('Bearer synthetic'),{status:503});
});
