export const demoWorkspaceStorageKey = 'pawon.workspace.demo.v3';

export const dateInJakarta = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(date);

const today = dateInJakarta();
const initial = {
  setup: { name: 'Dapur Bu Rina', owner: 'Bu Rina', unit: 'porsi', margin: 20, mode: 'team', orderType: 'Harian dan acara', opens: '06:00', closes: '14:00', workers: 3, equipment: '2 kompor dan 1 meja kemas', cash: 800000, portions: 150 },
  customers: [{ id: 'customer-1', name: 'Ibu Ratih', subscription: 'Tidak' }],
  ingredients: [
    { id: 'rice', name: 'Beras', unit: 'g', stock: 4500, price: 16 },
    { id: 'chicken', name: 'Ayam', unit: 'g', stock: 5500, price: 38 },
    { id: 'soy', name: 'Kecap manis', unit: 'ml', stock: 1000, price: 30 },
    { id: 'shallot', name: 'Bawang merah', unit: 'g', stock: 500, price: 45 },
    { id: 'garlic', name: 'Bawang putih', unit: 'g', stock: 300, price: 40 },
    { id: 'chili', name: 'Cabai', unit: 'g', stock: 250, price: 60 },
    { id: 'oil', name: 'Minyak goreng', unit: 'ml', stock: 1000, price: 20 },
    { id: 'sugar', name: 'Gula', unit: 'g', stock: 500, price: 18 },
    { id: 'salt', name: 'Garam', unit: 'g', stock: 500, price: 12 },
    { id: 'box', name: 'Kotak makan', unit: 'pcs', stock: 100, price: 1000 },
  ],
    menus: [{ id: 'ayam', name: 'Nasi ayam kecap', price: 15000,
    pricing: { costs: { packaging: 0, labor: 1500, overhead: 375, equipmentCost: 0, delivery: 0 }, target: 20, rounding: 500 },   // ← baris baru
    routine: { equipment: 'Kompor 1', assignee: 'Bu Rina', extra: 75000,
      schedule: { units: 1, portionsPerBatch: 40, minutesPerBatch: 35, packing: 10, transit: 15, buffer: 10 } },
    ingredients: [
      { id: 'rice', quantity: 75 }, { id: 'chicken', quantity: 100 },
      { id: 'soy', quantity: 15 }, { id: 'shallot', quantity: 8 },
      { id: 'garlic', quantity: 4 }, { id: 'chili', quantity: 3 },
      { id: 'oil', quantity: 10 }, { id: 'sugar', quantity: 3 },
      { id: 'salt', quantity: 1.5 }, { id: 'box', quantity: 1 },
    ] }],
  orders: [{ id: 'order-1', name: 'Pesanan acara Ibu Ratih', customerId: 'customer-1', menuId: 'ayam', portions: 40, due: today, status: 'Draf' }],
  tasks: [{ id: 'task-1', name: 'Masak ayam kecap', assignee: 'Sari', due: today, status: 'Belum dimulai' }],
  movements: [], deliveries: [], payments: [], issues: [],
  team: [{ id: 'owner', name: 'Bu Rina', role: 'Pemilik' }, { id: 'worker', name: 'Sari', role: 'Pekerja' }, { id: 'admin', name: 'Dewi', role: 'Admin' }],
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


