/** HTTP-only name/PIN input. PINs must never become game or viewer DTOs. */
export function playerName(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 256 || !value.isWellFormed()) return null;
  const name = value.trim().normalize('NFC');
  if (!name || [...name].length > 32 || /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(name)) return null;
  return name;
}
export function playerPin(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9]{6,12}$/.test(value);
}
export function decodePlayerAuth(value: unknown): { name: string; pin: string } | null {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) ||
    Reflect.ownKeys(value).length !== 2
  )
    return null;
  const n = Object.getOwnPropertyDescriptor(value, 'name');
  const p = Object.getOwnPropertyDescriptor(value, 'pin');
  if (!n || !p || !Object.hasOwn(n, 'value') || !Object.hasOwn(p, 'value')) return null;
  const name = playerName(n.value);
  return name && playerPin(p.value) ? { name, pin: p.value } : null;
}
