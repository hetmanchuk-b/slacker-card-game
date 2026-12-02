/// <reference types="vite/client" />
import type { Card } from './game-stream.ts';

// Original CC0-1.0 artwork; provenance/license: docs/design/variant-a/ASSET-MANIFEST.md.
// Bundle the entire fixed deck, not identity-dependent HTTP image requests.
// Import only accepted faces: the back and wood proofs remain unapproved.
const sources = import.meta.glob<string>('../../docs/design/variant-a/faces/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const urls = new Map(
  Object.entries(sources).map(([path, svg]) => [
    path.split('/').at(-1)!,
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  ]),
);

/** Call only for a currently authorized face, never a hidden handle. */
export function cardFaceArt(card: Card): string | undefined {
  const { rank, suit } = card.face;
  const name = ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' } as Record<number, string>)[rank] ?? rank;
  return urls.get(`${name}-${suit}.svg`);
}
