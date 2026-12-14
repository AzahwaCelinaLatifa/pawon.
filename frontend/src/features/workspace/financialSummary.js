import { balanceDue } from './invoices.js';

export function financialSummary(workspace, from, to) {
  const within = (date) => date >= from && date <= to;
  const payments = workspace.payments.filter((row) => within(row.due));
  let income = 0;
  let expense = 0;
  const timeline = new Map();
  for (const payment of payments) {
    const day = timeline.get(payment.due) ?? { date: payment.due, masuk: 0, keluar: 0 };
    if (payment.type === 'Pemasukan') { income += payment.amount; day.masuk += payment.amount; }
    else { expense += payment.amount; day.keluar += payment.amount; }
    timeline.set(payment.due, day);
  }
  const orders = workspace.orders.filter((order) => order.status === 'Dikonfirmasi' && within(order.due) && Number.isFinite(order.invoice));
  const asOf = { payments: workspace.payments.filter((row) => row.due <= to) };
  const invoiceTotal = orders.reduce((sum, order) => sum + order.invoice, 0);
  const receivables = orders.reduce((sum, order) => sum + balanceDue(asOf, order), 0);
  const costedOrders = orders.filter((order) => Number.isFinite(order.reservation?.cost) && order.reservation.cost >= 0);
  const estimatedCost = costedOrders.reduce((sum, order) => sum + order.reservation.cost, 0);
  const estimateComplete = costedOrders.length === orders.length;
  const volume = new Map();
  for (const order of orders) volume.set(order.menuId, (volume.get(order.menuId) ?? 0) + order.portions);
  const menus = [...volume].map(([id, portions]) => ({ id, portions, name: workspace.menus.find((menu) => menu.id === id)?.name ?? 'Menu terdahulu' })).sort((a, b) => b.portions - a.portions);
  const estimatedProfit = estimateComplete ? invoiceTotal - estimatedCost : null;
  const estimatedMargin = estimateComplete && invoiceTotal > 0 ? estimatedProfit / invoiceTotal * 100 : null;
  return {
    income, expense, net: income - expense, timeline: [...timeline.values()].sort((a, b) => a.date.localeCompare(b.date)),
    invoiceTotal, receivables, estimatedCost, estimatedProfit, estimatedMargin,
    estimatedOrderCount: costedOrders.length, orderCount: orders.length, menus,
  };
}
