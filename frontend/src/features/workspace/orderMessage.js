export function parseOrderMessage(message) {
  const name = message.match(/^\s*(?:nama pesanan|pesanan|acara)\s*:\s*(.+)$/im)?.[1]?.trim() ?? '';
  const portions = message.match(/\b(\d+)\s*(?:porsi|kotak|box)\b/i)?.[1] ?? '';
  const date = message.match(/\b(\d{4}-\d{2}-\d{2})\b/)?.[1] ?? '';
  return { name, portions, date };
}
