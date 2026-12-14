import { balanceDue } from './invoices.js';

export function cashProjection(workspace, today) {
  const openingCash = workspace.setup?.cash;
  if (!Number.isFinite(openingCash)) return null;

  const payments = workspace.payments ?? [];
  const recordedCash = payments.filter((payment) => payment.due <= today).reduce((sum, payment) => (
    sum + (payment.type === 'Pemasukan' ? payment.amount : -payment.amount)
  ), 0);
  const invoices = { ...workspace, payments };
  const receivedInvoices = { ...workspace, payments: payments.filter((payment) => payment.due <= today) };
  const confirmedOrders = workspace.orders
    .filter((order) => order.status === 'Dikonfirmasi' && Number.isSafeInteger(order.invoice));
  const receivables = confirmedOrders
    .reduce((sum, order) => sum + Math.max(0, balanceDue(receivedInvoices, order)), 0);
  const expectedInvoices = confirmedOrders
    .filter((order) => order.due >= today)
    .reduce((sum, order) => sum + Math.max(0, balanceDue(invoices, order)), 0);
  const scheduledReceipts = payments
    .filter((payment) => payment.due > today && payment.type === 'Pemasukan')
    .reduce((sum, payment) => sum + payment.amount, 0);
  const expenses = payments
    .filter((payment) => payment.type === 'Pengeluaran')
    .reduce((sum, payment) => sum + payment.amount, 0);

  return {
    openingCash,
    availableCash: openingCash + recordedCash,
    expectedReceipts: expectedInvoices + scheduledReceipts,
    receivables,
    expenses,
  };
}
