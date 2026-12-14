import { expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// All requests stay on loopback. Only the temporary API uses the PGlite database.
export async function seedKitchen(db, api, token) {
  expect(db.provider).toBe('pglite');
  async function post(path, body) {
    const response = await fetch(api + '/api/businesses' + path, {
      method:'POST', headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + token },
      body:JSON.stringify(body),
    });
    const json = await response.json();
    expect(response.ok, json.message).toBeTruthy();
    return json;
  }
  const { id, data } = await post('', {name:'Dapur Uji'});
  await post('/' + id + '/commands', { operation:'setup', revision:0, requestId:randomUUID(),
    payload:{...data.setup, portions:80, firstMenu:'Nasi putih'} });
  await post('/' + id + '/commands', { operation:'create', revision:1, requestId:randomUUID(),
    payload:{table:'ingredients',row:{id:randomUUID(),name:'Beras',stock:20000,unit:'g',price:10}} });
  return id;
}

export function syntheticStorage() {
  const files = new Map();
  return {
    files,
    async put(bucket,path,bytes) {
      expect(bucket).toBe('pawon-menu');
      expect(bytes.toString('ascii',8,12)).toBe('WEBP');
      files.set(path,bytes);
    },
    async sign(bucket,path,ttl) {
      expect(bucket).toBe('pawon-menu');
      expect(files.has(path)).toBeTruthy();
      expect(ttl).toBe(300);
      return 'http://127.0.0.1:4199/storage/v1/object/sign/'+bucket+'/'+path+'?token=fixture';
    },
    async remove(bucket,path) { files.delete(path); },
  };
}

export function cloudFixture(db, id, files) {
  const listeners = new Map();
  const topic = 'realtime:pawon-' + id;
  async function storage(route) {
    const request = route.request();
    expect(request.method()).toBe('GET');
    const url = new URL(request.url());
    const path=url.pathname.split('/pawon-menu/')[1];
    expect(path.startsWith(id+'/')).toBeTruthy();
    expect(url.searchParams.get('token')).toBe('fixture');
    return route.fulfill({contentType:'image/webp',body:files.get(path)});
  }

  async function connect(page) {
    await page.route('http://127.0.0.1:4199/storage/v1/**',storage);
    await page.routeWebSocket('ws://127.0.0.1:4199/realtime/v1/websocket**', socket => {
      const send = ({topic,ref=null,join_ref=null,event,payload}) => socket.send(
        JSON.stringify([join_ref,ref,topic,event,payload]));
      function leave() {
        if (listeners.get(page) === send) listeners.delete(page);
      }
      socket.onClose(leave);
      socket.onMessage(raw => {
        const [join_ref,ref,channel,event,payload] = JSON.parse(raw);
        const response = {};
        if (event === 'phx_join') {
          expect(channel).toBe(topic);
          const [change] = payload.config.postgres_changes;
          expect(change).toMatchObject({event:'*',schema:'public',table:'WorkspaceSignal',filter:'id=eq.' + id});
          response.postgres_changes = [{...change,id:1}];
          listeners.set(page,send);
        }
        if (event === 'phx_leave') leave();
        send({topic:channel,ref,join_ref,event:'phx_reply',payload:{status:'ok',response}});
      });
    });
  }
  async function publish() {
    const [record] = await db.run(q => q('SELECT id,revision FROM "WorkspaceSignal" WHERE id=$1',[id]));
    expect(record.revision).toBe(3);
    const data = {schema:'public',table:'WorkspaceSignal',type:'UPDATE',record,old_record:{id},
      commit_timestamp:new Date().toISOString(),columns:[{name:'id',type:'text'},{name:'revision',type:'int4'}],errors:null};
    for (const send of listeners.values()) {
      send({topic,event:'postgres_changes',payload:{ids:[1],data}});
    }
  }
  return {connect,publish,files,listeners};
}
