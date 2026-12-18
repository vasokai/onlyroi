/** The dashboard writes a code as 16 characters; the terminal and its API write it in dashed groups of four. */
export function plainCode(code: string): string {
  return code.replaceAll('-', '');
}

export function dashedCode(code: string): string {
  return (plainCode(code).match(/.{1,4}/g) ?? []).join('-');
}
