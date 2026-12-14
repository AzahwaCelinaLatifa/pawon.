export function findDemoInvite(workspace, token, now = Date.now()) {
  const invitation = (workspace.demoInvitations ?? []).find((item) => item.token === token);
  if (!invitation || !['admin', 'worker'].includes(invitation.role)) throw new Error('Undangan demo tidak ditemukan di browser ini.');
  if (invitation.acceptedAt || invitation.revokedAt) throw new Error('Undangan sudah dipakai atau dicabut.');
  if (invitation.expiresAt <= now) throw new Error('Undangan sudah kedaluwarsa.');
  return invitation;
}

export function acceptDemoInvite(workspace, token, now = Date.now()) {
  const invitation = findDemoInvite(workspace, token, now);
  return { ...workspace, demoInvitations: workspace.demoInvitations.map((item) => item.id === invitation.id ? { ...item, acceptedAt: now } : item) };
}
