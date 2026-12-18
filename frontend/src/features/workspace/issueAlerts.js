export function issueAlerts(data) {
  const kitchen = (data.issues ?? [])
    .filter((issue) => issue.status !== 'Selesai')
    .map((issue) => ({
      id: 'kendala-' + issue.id,
      title: 'Kendala dapur',
      detail: issue.name + (issue.author ? ' · dicatat ' + issue.author : ''),
      url: '/usaha/kendala',
      urgent: 'Perlu dicek',
      due: '',
    }));

  const delivery = (data.orders ?? [])
    .filter((order) => order.fulfillment?.openIssue)
    .map((order) => ({
      id: 'kirim-' + order.id + '-' + (order.fulfillment.history?.length ?? 0),
      title: 'Kendala pengiriman',
      detail: order.name + ': ' + order.fulfillment.openIssue.detail,
      url: '/usaha/pengiriman',
      urgent: 'Perlu dicek',
      due: '',
    }));

  return [...kitchen, ...delivery];
}