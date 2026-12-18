export function entityId(firm: string, externalId: string | number): string {
  return `${firm}:${externalId}`;
}
