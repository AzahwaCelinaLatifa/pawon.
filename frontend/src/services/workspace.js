export const demoWorkspaceStorageKey = 'pawon.workspace.demo.v2';

export const dateInJakarta = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(date);

const today = dateInJakarta();
const initial = {
  setup: { name: 'Dapur Bu Rina', mode: 'team', orderType: 'Harian dan acara', opens: '06:00', closes: '14:00', workers: 3, equipment: '2 kompor dan 1 meja kemas', cash: 800000, portions: 150 },
  customers: [{ id: 'customer-1', name: 'Ibu Ratih', subscription: 'Tidak' }],
  ingredients: [{ id: 'rice', name: 'Beras', unit: 'g', stock: 4500, price: 16 }, { id: 'chicken', name: 'Ayam', unit: 'g', stock: 5500, price: 38 }],
  menus: [{ id: 'ayam', name: 'Nasi ayam kecap', price: 15000, ingredients: [{ id: 'rice', quantity: 75 }, { id: 'chicken', quantity: 100 }] }],
  orders: [{ id: 'order-1', name: 'Pesanan acara Ibu Ratih', customerId: 'customer-1', menuId: 'ayam', portions: 40, due: today, status: 'Draf' }],
  tasks: [{ id: 'task-1', name: 'Masak ayam kecap', assignee: 'Sari', due: today, status: 'Belum dimulai' }],
  movements: [], deliveries: [], payments: [], issues: [], team: [{ id: 'worker', name: 'Sari', role: 'Pekerja' }, { id: 'admin', name: 'Dewi', role: 'Admin' }],
};

function read() {
  const raw = sessionStorage.getItem(demoWorkspaceStorageKey);
  return raw ? JSON.parse(raw) : structuredClone(initial);
}

export const workspaceKey = ['pawon', 'demo-workspace'];

export const workspaceService = {
  read: async () => read(),
  update: async (update) => {
    const commit = () => {
      const next = update(read());
      sessionStorage.setItem(demoWorkspaceStorageKey, JSON.stringify(next));
      return next;
    };
    return navigator.locks ? navigator.locks.request(demoWorkspaceStorageKey, commit) : commit();
  },
};


