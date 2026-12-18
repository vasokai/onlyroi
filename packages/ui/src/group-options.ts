/** Splits a list into runs that share a group, in the order they come; an item with no group is a run of its own kind. */
export function groupOptions<T extends { group?: string }>(options: readonly T[]): [string, T[]][] {
  const groups: [string, T[]][] = [];
  for (const option of options) {
    const name = option.group ?? '';
    const last = groups.at(-1);
    if (last && last[0] === name) last[1].push(option);
    else groups.push([name, [option]]);
  }
  return groups;
}
