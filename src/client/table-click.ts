export type TableAction =
  Readonly<{ type: 'draw-card' }> | Readonly<{ type: 'open-stump'; cardId: string }>;
type Point = Readonly<{ pointerId: number; x: number; y: number }>;
const same = (a: TableAction, b: TableAction) =>
  a.type === b.type &&
  (a.type === 'draw-card' || (b.type === 'open-stump' && a.cardId === b.cardId));

/** Click-only mesh input. No faces, ownership, command queue or drag dispatch. */
export class TableClick {
  #down: Readonly<{ action: TableAction; point: Point }> | null = null;
  #contacts = new Set<number>();
  #blocked = false;
  get active() {
    return this.#down !== null;
  }
  get blocked() {
    return this.#blocked;
  }
  press(pointerId: number) {
    this.#contacts.delete(pointerId); // Fresh physical cycle, even after a missed release.
    if (!this.#contacts.size) this.#blocked = false;
    this.#contacts.add(pointerId);
    if (this.#contacts.size > 1) this.cancel();
  }
  end(pointerId: number) {
    this.#contacts.delete(pointerId);
    if (!this.#contacts.size) this.#blocked = false;
  }
  begin(action: TableAction, point: Point & Readonly<{ button: number; isPrimary: boolean }>) {
    if (this.#blocked || this.#down || point.button !== 0 || !point.isPrimary) return false;
    this.#down = { action, point };
    return true;
  }
  move(point: Point) {
    const down = this.#down;
    if (
      down &&
      down.point.pointerId === point.pointerId &&
      Math.hypot(point.x - down.point.x, point.y - down.point.y) >= 8
    )
      this.cancel();
  }
  finish(point: Point, target: TableAction | null): TableAction | null {
    const down = this.#down;
    if (!down || down.point.pointerId !== point.pointerId) return null;
    this.move(point);
    const allowed = this.#down && !this.#blocked && target && same(down.action, target);
    this.#down = null; // Clear before a synchronous command publication.
    return allowed ? down.action : null;
  }
  cancel() {
    this.#down = null;
    if (this.#contacts.size) this.#blocked = true;
  }
  reset() {
    this.cancel();
    this.#contacts.clear();
    this.#blocked = false;
  }
}
