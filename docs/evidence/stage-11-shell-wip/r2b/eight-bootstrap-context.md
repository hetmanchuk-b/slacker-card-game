# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: table-presentation.spec.ts >> 8-seat real bootstrap / projected scenario: readable private tray, ordered public table, resize and context recovery
- Location: tests\browser\table-presentation.spec.ts:71:3

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('game-paused')
Expected: "Running"
Received: "Paused"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('game-paused') with timeout 5000ms
  - waiting for getByTestId('game-paused')
    11 × locator resolved to <span hidden="" data-testid="game-paused">Paused</span>
       - unexpected value "Paused"

```

```yaml
- main:
  - region "Your lobby":
    - text: Penky
    - status: Connected
    - text: Paused · Dealing
    - navigation "Game panels":
      - button "Room"
      - button "Chat"
      - button "Procedures"
      - button "Controls"
    - region "Table overview":
      - heading "At the table" [level=4]
      - paragraph: Table ready
      - paragraph: "Deck: 36; table: 0; discard: 0. Click the deck or your stumps where targets are large enough, or use the HTML card controls below."
      - list "Your table hand"
    - button "Draw card" [disabled]
    - button "Table details"
    - status
```

# Test source

```ts
  1   | import { expect } from '@playwright/test';
  2   | import type { Browser, BrowserContext, Page } from '@playwright/test';
  3   | 
  4   | export async function setup(
  5   |   browser: Browser,
  6   |   origin: string,
  7   |   wall: { now: number },
  8   |   count: number,
  9   |   prepare?: (page: Page) => Promise<void>,
  10  |   prepareEach = false,
  11  |   presentation: 'native' | 'graphical' = 'native',
  12  | ) {
  13  |   const contexts: BrowserContext[] = [];
  14  |   const pages: Page[] = [];
  15  |   try {
  16  |     let lobbyId = '';
  17  |     for (let index = 0; index < count; index++) {
  18  |       if (index === 6) wall.now += 60001; // Existing guest issuance policy, not a bypass.
  19  |       const context = await browser.newContext({ ignoreHTTPSErrors: true });
  20  |       contexts.push(context);
  21  |       const page = await context.newPage();
  22  |       pages.push(page);
  23  |       await page.clock.install();
  24  |       if (index === 0 || prepareEach) await prepare?.(page);
  25  |       await page.goto(origin);
  26  |       if (index === 0) {
  27  |         await page.getByRole('button', { name: 'Create lobby', exact: true }).click();
  28  |         await expect(page.getByTestId('lobby-id')).toBeVisible();
  29  |         lobbyId = await page.getByTestId('lobby-id').innerText();
  30  |       } else {
  31  |         await page.getByLabel('Lobby reference (required)').fill(lobbyId);
  32  |         await page.getByRole('checkbox').check();
  33  |         await page.getByRole('button', { name: 'Join as a new guest' }).click();
  34  |         await expect(page.getByTestId('seat-id')).toBeVisible();
  35  |       }
  36  |     }
  37  |     for (const page of pages) {
  38  |       await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  39  |       await expect(
  40  |         page.getByRole('button', { name: 'Accept current agreements', exact: true }),
  41  |       ).toBeEnabled();
  42  |       await page.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
  43  |       await expect(
  44  |         page.getByRole('button', { name: 'Withdraw acceptance', exact: true }),
  45  |       ).toBeVisible();
  46  |       await page.getByRole('button', { name: 'Connect game', exact: true }).click();
  47  |       await expect(page.getByTestId('connection-status')).toHaveText('attached');
  48  |     }
  49  |     await pages[0]!.getByRole('button', { name: 'Attempt first start', exact: true }).click();
  50  |     await expect(pages[0]!.getByTestId('game-phase')).toHaveText('dealing');
  51  |     for (const page of pages.slice(1)) {
  52  |       await page.getByRole('button', { name: 'Resync game', exact: true }).click();
  53  |       await expect(page.getByTestId('game-phase')).toHaveText('dealing');
  54  |     }
> 55  |     for (const page of pages) await expect(page.getByTestId('game-paused')).toHaveText('Running');
      |                                                                             ^ Error: expect(locator).toHaveText(expected) failed
  56  |     await initialRecipient(pages);
  57  |     // Existing functional suites exercise the explicit native alternative, not
  58  |     // an assumed document-style default. Graphical suites opt in below.
  59  |     if (presentation === 'native') for (const page of pages) await nativeControls(page);
  60  |     return { contexts, pages };
  61  |   } catch (error) {
  62  |     await Promise.all(contexts.map((context) => context.close()));
  63  |     throw error;
  64  |   }
  65  | }
  66  | export async function nativeControls(page: Page) {
  67  |   if ((await page.getByTestId('game-shell').getAttribute('data-native')) !== 'true')
  68  |     await page.getByRole('button', { name: 'Controls', exact: true }).click();
  69  | }
  70  | export async function roomAction(page: Page, name: 'Resync game' | 'Disconnect game') {
  71  |   await page.getByRole('button', { name: 'Room', exact: true }).click();
  72  |   await page.getByRole('button', { name, exact: true }).click();
  73  |   if (name === 'Resync game') {
  74  |     await expect(page.getByTestId('connection-status')).toHaveText('observing');
  75  |     await page.getByRole('button', { name: 'Close panel', exact: true }).click();
  76  |   }
  77  | }
  78  | export async function graphicalControls(page: Page) {
  79  |   if ((await page.getByTestId('game-shell').getAttribute('data-native')) === 'true')
  80  |     await page.getByRole('button', { name: 'Close panel', exact: true }).click();
  81  | }
  82  | export async function setupGraphical(
  83  |   browser: Browser,
  84  |   origin: string,
  85  |   wall: { now: number },
  86  |   count: number,
  87  |   prepare?: (page: Page) => Promise<void>,
  88  |   prepareEach = false,
  89  | ) {
  90  |   return setup(browser, origin, wall, count, prepare, prepareEach, 'graphical');
  91  | }
  92  | export async function initialRecipient(pages: Page[]) {
  93  |   let first = -1;
  94  |   await expect
  95  |     .poll(async () => {
  96  |       first = (
  97  |         await Promise.all(pages.map((p) => p.getByTestId('initial-recipient').count()))
  98  |       ).indexOf(1);
  99  |       return first;
  100 |     })
  101 |     .toBeGreaterThanOrEqual(0);
  102 |   return first;
  103 | }
  104 | export async function deal(pages: Page[]) {
  105 |   const first = await initialRecipient(pages);
  106 |   for (let draw = 0; draw < 36; draw++) {
  107 |     await pages[(first + draw) % pages.length]!.getByRole('button', {
  108 |       name: 'Draw card',
  109 |       exact: true,
  110 |     }).click();
  111 |     for (const page of pages)
  112 |       await expect(page.getByTestId('deck-count')).toHaveText(String(35 - draw));
  113 |   }
  114 |   return { first, leader: (first + 35) % pages.length };
  115 | }
  116 | 
```