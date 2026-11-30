# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: game-shell.spec.ts >> owner rollback modal keeps the current private notice reachable without extending or replaying it
- Location: tests\browser\game-shell.spec.ts:185:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('History: complete.')
Expected: visible
Timeout: 8000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('History: complete.') with timeout 8000ms
  - waiting for getByText('History: complete.')

```

```yaml
- main:
  - region "Your lobby":
    - text: Penky
    - status: disconnected
    - navigation "Game panels":
      - button "Room"
      - button "Chat"
      - button "Procedures"
      - button "Controls"
      - button "History"
    - status: No current baseline was confirmed. This does not prove that the lobby has no assigned game.
    - heading "Current game unavailable" [level=2]
    - paragraph: Reconnect for an authorized baseline. No action is replayed.
    - status
    - dialog "Game panel":
      - button "Close panel"
      - status: Draw accepted.
      - status: Move accepted as an in-game violation.
      - status: Lobby confirmed. You are its owner.
      - link "Open lobby in another tab":
        - /url: "#lobby=657b5876-73a4-4761-9c76-e3361bd3b042"
      - term: Lobby reference
      - definition: 657b5876-73a4-4761-9c76-e3361bd3b042
      - term: Your seat
      - definition: "1"
      - term: Seat reference
      - definition: cc9ea404-96b1-47be-bc7f-805e9d7d7454
      - term: Role
      - definition: Owner
      - paragraph: Seat numbers identify places in the lobby, not whose turn it is.
      - region "Lobby agreements":
        - heading "Lobby agreements" [level=3]
        - paragraph: This is a snapshot, not live updates. Refresh replaces any unsaved draft. Acceptance means agreement to the current terms only, not general readiness to play.
        - button "Refresh agreements"
        - status
      - heading "Game connection" [level=3]
      - button "Connect game"
      - button "Disconnect game" [disabled]
      - button "Retry original first start" [disabled]
      - paragraph: Resync uses a fresh connection to fence old packets. No offline commands or missed observations are replayed. First-start retries keep the original ID and null expected head. Refresh agreements before a new start.
      - heading "HTML table controls" [level=3]
      - paragraph: No current game baseline is displayed. Reconnect/resync to confirm it.
      - heading "Cards and dealing" [level=4]
      - heading "Table and play" [level=4]
      - region "Claims and voting":
        - heading "Claims and voting" [level=3]
        - status
        - form "Submit violation claim":
          - group "Report a violation":
            - text: Report a violation Accused seat (required)
            - combobox "Accused seat (required)" [disabled]:
              - option "Choose accused seat" [disabled] [selected]
            - text: Reason (required)
            - textbox "Reason (required)" [disabled]
            - text: Evidence type
            - combobox "Evidence type" [disabled]:
              - option "Spoken episode" [disabled] [selected]
              - option "Retained chat message" [disabled]
              - option "Observed action" [disabled]
            - text: Exact spoken episode key (required)
            - textbox "Exact spoken episode key (required)" [disabled]
            - paragraph: Enter the exact key manually. No key is generated, inferred, suggested or reused. Only a deliberate manual entry can refer to the same episode again.
            - paragraph: Retention or visibility does not mean evidence is still eligible. The server determines original author, scope and deadline; boundary races can technically reject a claim.
            - button "Submit claim" [disabled]
        - status
        - status
      - heading "Penalty contribution" [level=4]
      - status
      - region "Retained lobby chat":
        - heading "Retained lobby chat" [level=3]
        - paragraph: "Uses the shared game connection, even when game visibility is denied. No live push: load pages explicitly. This mounted lobby retains an uncertain message ID/text in memory only; keep the tab open to retry. Agreements remain separately accessible."
        - status
        - form "Retained lobby chat":
          - text: Chat message (required)
          - textbox "Chat message (required)"
          - button "Post chat message" [disabled]
        - button "Read chat from beginning" [disabled]
        - button "Read next chat page" [disabled]
        - paragraph: "History cursor: 0. A short page does not prove completion. Each page replaces the previous page; post replies never advance this cursor."
        - list
      - region "Owner metadata timeline":
        - heading "Owner metadata timeline" [level=3]
        - paragraph: Current match only. No card previews or ballot choices. Selection does not execute rollback.
        - button "Refresh owner history" [disabled]
        - status: "History: uncertain. 0 records loaded. Refresh owner history to explicitly restart."
      - region "Owner rollback":
        - heading "Owner rollback" [level=4]
        - button "Review selected rollback" [disabled]
        - status: "Rollback: none."
        - paragraph: Retry references exist only while this page is mounted. Reload loses an uncertain rollback reference; inspect fresh history and state before any new attempt. A technical acknowledgment is not the restored baseline.
```

# Test source

```ts
  100 | 
  101 | test('large scene hand scrolls without commands; keyboard reveals offscreen sources; graphics loss exposes HTML controls', async ({
  102 |   browser,
  103 |   origin,
  104 |   wall,
  105 | }, info) => {
  106 |   const { pages, contexts } = await setup(browser, origin, wall, 2);
  107 |   try {
  108 |     const deck = createDeck();
  109 |     const fixture = await installScenario(
  110 |       pages,
  111 |       scenario({ hands: [deck.slice(0, 35), deck.slice(35)] }),
  112 |     );
  113 |     const page = pages[0]!;
  114 |     await page.setViewportSize({ width: 360, height: 800 });
  115 |     const hand = page.getByTestId('table-private-hand');
  116 |     await expect(hand.locator('button')).toHaveCount(35);
  117 |     await expect(hand).toHaveAttribute('data-fan', 'false');
  118 |     await page.getByRole('button', { name: 'Later cards', exact: true }).click();
  119 |     await hand.locator('button').last().focus();
  120 |     await expect(hand.locator('button').last()).toBeInViewport();
  121 |     expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
  122 |       true,
  123 |     );
  124 |     expect(fixture.commands).toHaveLength(0);
  125 |     await page.locator('.game-brand').click();
  126 |     await page.screenshot({ path: info.outputPath('running-large-hand.png') });
  127 |     await page
  128 |       .locator('.table-field canvas')
  129 |       .evaluate((c) =>
  130 |         (c as HTMLCanvasElement)
  131 |           .getContext('webgl2')!
  132 |           .getExtension('WEBGL_lose_context')!
  133 |           .loseContext(),
  134 |       );
  135 |     await expect(
  136 |       page.getByRole('heading', { name: 'HTML table controls', exact: true }),
  137 |     ).toBeVisible();
  138 |     await expect(page.getByTestId('own-hand').getByRole('button')).toHaveCount(35);
  139 |     await page.getByRole('button', { name: 'Restore table graphics', exact: true }).click();
  140 |     await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  141 |     expect(fixture.commands).toHaveLength(0);
  142 |   } finally {
  143 |     await Promise.all(contexts.map((c) => c.close()));
  144 |   }
  145 | });
  146 | 
  147 | test('physical card edge cannot cover the opaque navy deck surface', async ({
  148 |   browser,
  149 |   origin,
  150 |   wall,
  151 | }) => {
  152 |   const { pages, contexts } = await setup(browser, origin, wall, 2);
  153 |   try {
  154 |     const page = pages[0]!;
  155 |     await page.setViewportSize({ width: 1440, height: 900 });
  156 |     const source = page.getByTestId('table-deck-source');
  157 |     await expect(source).toBeVisible();
  158 |     const png = await source.screenshot();
  159 |     const ratio = await page.evaluate(async (base64) => {
  160 |       const image = new Image();
  161 |       image.src = 'data:image/png;base64,' + base64;
  162 |       await image.decode();
  163 |       const canvas = document.createElement('canvas');
  164 |       canvas.width = image.width;
  165 |       canvas.height = image.height;
  166 |       const c = canvas.getContext('2d')!;
  167 |       c.drawImage(image, 0, 0);
  168 |       const p = c.getImageData(0, 0, canvas.width, canvas.height).data;
  169 |       let navy = 0,
  170 |         total = 0;
  171 |       for (let y = Math.ceil(image.height * 0.2); y < image.height * 0.8; y++)
  172 |         for (let x = Math.ceil(image.width * 0.2); x < image.width * 0.8; x++) {
  173 |           const i = (y * image.width + x) * 4;
  174 |           total++;
  175 |           if (p[i + 2]! > p[i]!) navy++;
  176 |         }
  177 |       return navy / total;
  178 |     }, png.toString('base64'));
  179 |     expect(ratio).toBeGreaterThan(0.85);
  180 |   } finally {
  181 |     await Promise.all(contexts.map((c) => c.close()));
  182 |   }
  183 | });
  184 | 
  185 | test('owner rollback modal keeps the current private notice reachable without extending or replaying it', async ({ browser, origin, wall }) => {
  186 |   test.setTimeout(90000);
  187 |   const { pages, contexts } = await test.step('real two-seat native bootstrap', () => nativeSetup(browser, origin, wall, 2));
  188 |   try {
  189 |     const owner = pages[0]!;
  190 |     await test.step('deal and await ordinary play', async () => {
  191 |       await deal(pages);
  192 |       await expect(owner.getByTestId('game-phase')).toHaveText('between-rounds', { timeout: 15000 });
  193 |     });
  194 |     await test.step('produce actor-only penalty-bound peek', async () => {
  195 |       await owner.getByRole('button', { name: 'Use closed stump 1', exact: true }).click({ timeout: 8000 });
  196 |       await expect(owner.getByTestId('fresh-peek')).toBeVisible();
  197 |     });
  198 |     await test.step('obtain a complete owner history snapshot', async () => {
  199 |       await owner.getByRole('button', { name: 'Refresh owner history', exact: true }).click({ timeout: 8000 });
> 200 |       await expect(owner.getByText('History: complete.', { exact: false })).toBeVisible({ timeout: 8000 });
      |                                                                             ^ Error: expect(locator).toBeVisible() failed
  201 |     });
  202 |     await test.step('select and open native rollback confirmation', async () => {
  203 |       await owner.getByLabel('Select branch 1 action 1', { exact: true }).check({ timeout: 5000 });
  204 |       await owner.getByRole('button', { name: 'Review selected rollback', exact: true }).click({ timeout: 5000 });
  205 |     });
  206 |     const modal = owner.getByRole('dialog', { name: 'Confirm owner rollback', exact: true });
  207 |     await test.step('current notice is reachable inside the modal', async () => {
  208 |       await expect(modal.getByTestId('fresh-peek')).toBeVisible();
  209 |       await modal.getByRole('button', { name: 'Dismiss private peek', exact: true }).click();
  210 |       await modal.getByRole('button', { name: 'Cancel rollback', exact: true }).click();
  211 |       await expect(owner.getByTestId('fresh-peek')).toHaveCount(0);
  212 |       await expect(pages[1]!.getByTestId('fresh-peek')).toHaveCount(0);
  213 |     });
  214 |   } finally {
  215 |     await Promise.all(contexts.map(c => c.close()));
  216 |   }
  217 | });
  218 | 
  219 | for (const count of [4, 8])
  220 |   test(`real ${count}-seat dealing to graphical shell, stable panels and browser visual evidence`, async ({
  221 |     browser,
  222 |     origin,
  223 |     wall,
  224 |   }, info) => {
  225 |     test.setTimeout(120000);
  226 |     const { pages, contexts } = await setup(browser, origin, wall, count);
  227 |     try {
  228 |       await deal(pages);
  229 |       const page = pages[0]!;
  230 |       await page.setViewportSize({ width: 1440, height: 900 });
  231 |       await expect(page.getByTestId('table-render-status')).toHaveText('Table ready');
  232 |       await expect(page.getByTestId('table-seat')).toHaveCount(count);
  233 |       await page.screenshot({ path: info.outputPath(`running-${count}.png`) });
  234 |       const field = await page.locator('.table-field canvas').boundingBox();
  235 |       await page.getByRole('button', { name: 'Chat', exact: true }).click();
  236 |       await expect(
  237 |         page.getByRole('heading', { name: 'Retained lobby chat', exact: true }),
  238 |       ).toBeVisible();
  239 |       expect(await page.locator('.table-field canvas').boundingBox()).toEqual(field);
  240 |       await page.screenshot({ path: info.outputPath(`running-chat-${count}.png`) });
  241 |       await page.getByRole('button', { name: 'Close panel', exact: true }).click();
  242 |       await page.setViewportSize({ width: 360, height: 800 });
  243 |       await expect(page.getByTestId('table-presentation').locator('.table-field')).toHaveAttribute(
  244 |         'aria-busy',
  245 |         'false',
  246 |       );
  247 |       await page.screenshot({ path: info.outputPath(`running-mobile-${count}.png`) });
  248 |       expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
  249 |         true,
  250 |       );
  251 |     } finally {
  252 |       await Promise.all(contexts.map((c) => c.close()));
  253 |     }
  254 |   });
  255 | 
```