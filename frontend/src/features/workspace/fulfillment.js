export function deliveryGroups(orders) {
  const groups = new Map();
  for (const order of orders) {
    const shipment = order.fulfillment;
    if (!shipment || shipment.method !== 'Antar' || shipment.stage === 'Diserahkan') continue;
    const destination = shipment.destination.trim().replace(/\s+/g, ' ');
    const deadline = order.reservation?.deadline || order.due;
    const key = JSON.stringify([deadline, destination.toLocaleLowerCase('id')]);
    if (!groups.has(key)) groups.set(key, { key, destination, deadline, orders: [], portions: 0 });
    const group = groups.get(key);
    group.orders.push(order);
    group.portions += order.portions;
  }
  return [...groups.values()].sort((a, b) => a.deadline.localeCompare(b.deadline));
}

export function advanceFulfillment(workspace, orderId, actor, change) {
  const order = workspace.orders.find((item) => item.id === orderId);
  if (order?.status !== 'Dikonfirmasi') throw new Error('Pesanan belum dikonfirmasi.');
  if (!actor.permissions.includes('kitchen') && order.reservation?.assignee !== actor.name) throw new Error('Pesanan ini bukan tugas Anda.');
  const previous = order.fulfillment ?? { stage: 'Persiapan', history: [] };
  const next = { ...previous };
  if (change.action === 'issue' && previous.stage === 'Dikirim' && !previous.openIssue) {
    const detail = change.detail?.trim();
    const followUp = change.followUp?.trim();
    if (!detail || !followUp) throw new Error('Isi masalah dan tindak lanjut pengiriman.');
    next.openIssue = { detail, followUp, author: actor.name };
  } else if (change.action === 'resolve' && previous.openIssue) {
    if (!change.resolution?.trim()) throw new Error('Isi hasil tindak lanjut.');
    next.openIssue = null;
  } else if (change.action === 'pack' && previous.stage === 'Persiapan') {
    const task = workspace.tasks?.find((row) => row.id === 'production-' + order.id);
    if (task && task.status !== 'Selesai') throw new Error('Lengkapi hasil memasak sebelum mengemas pesanan.');
    if (change.packed !== order.portions || (!change.destination?.trim() && change.method==='Antar') || !['Antar', 'Ambil sendiri','Sajikan'].includes(change.method)) throw new Error('Periksa jumlah kemasan dan lokasi serah terima.');
    const entries = change.entries ?? [];
    if (entries.length && (entries.some(({ quantity, name, checked }) => !Number.isSafeInteger(quantity) || quantity <= 0 || !name.trim() || !checked)
        || entries.reduce((sum, line) => sum + line.quantity, 0) !== order.portions)) {
      throw new Error('Pastikan setiap kemasan tercentang dan jumlahnya sama dengan porsi pesanan.');
    }
    Object.assign(next, { stage: 'Dikemas', packed: change.packed, destination: change.destination?.trim() || workspace.setup?.name || 'Di tempat', method: change.method, entries });
  } else if (change.action === 'depart' && previous.stage === 'Dikemas' && previous.method === 'Antar') {
    next.stage = 'Dikirim';
  } else if (change.action === 'receive' && (previous.stage === 'Dikirim' || (previous.stage === 'Dikemas' && previous.method !== 'Antar'))) {
    if (previous.openIssue) throw new Error('Selesaikan masalah pengiriman sebelum serah terima.');
    if (!change.recipient.trim()) throw new Error('Isi nama penerima.');
    Object.assign(next, { stage: 'Diserahkan', recipient: change.recipient.trim() });
  } else {
    throw new Error('Periksa status pengemasan dan pengiriman terbaru.');
  }
  next.history = [...(previous.history ?? []), { stage: next.stage, actor: actor.name, at: new Date().toISOString(), action: change.action,
    ...(change.action === 'issue' && next.openIssue), ...(change.action === 'resolve' && { resolution: change.resolution.trim() }) }];
  return { ...workspace, orders: workspace.orders.map((item) => item.id === orderId ? { ...item, fulfillment: next } : item) };
}

