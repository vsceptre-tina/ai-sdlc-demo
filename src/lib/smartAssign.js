const assigneeMap = [
  { keyword: ['launch', 'demo', 'rollout'], assignee: 'Nia' },
  { keyword: ['analytics', 'dashboard', 'metrics'], assignee: 'Mina' },
  { keyword: ['design', 'copy', 'palette', 'ux'], assignee: 'Ari' },
  { keyword: ['backend', 'api', 'infrastructure'], assignee: 'Theo' },
];

export function pickAssignee(title) {
  if (!title) {
    return 'Jordan';
  }

  const normalized = title.toLowerCase();
  const match = assigneeMap.find((entry) => entry.keyword.some((keyword) => normalized.includes(keyword)));
  return match?.assignee ?? 'Jordan';
}

export { assigneeMap };
