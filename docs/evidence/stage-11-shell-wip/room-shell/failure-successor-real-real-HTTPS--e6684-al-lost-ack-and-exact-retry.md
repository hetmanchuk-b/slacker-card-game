# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: successor-real.spec.ts >> real HTTPS/PG successor: Node-seat finished precondition; UI consent/new member, denial, lost ack and exact retry
- Location: tests\browser\successor-real.spec.ts:6:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByTestId('match-results')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByTestId('match-results') with timeout 5000ms
  - waiting for getByTestId('match-results')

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
      - heading "Game connection" [level=2]
      - button "Connect game"
      - button "Disconnect game" [disabled]
      - button "Retry original first start" [disabled]
      - group: Connection and retry details
      - status: Lobby confirmed. You are its owner.
      - link "Open lobby in another tab":
        - /url: "#lobby=55ffc09b-c6c2-4caa-862c-a6f8d44652f8"
      - term: Lobby reference
      - definition: 55ffc09b-c6c2-4caa-862c-a6f8d44652f8
      - term: Your seat
      - definition: "1"
      - term: Seat reference
      - definition: fb868258-8d4c-4531-ba00-d3094e863187
      - term: Role
      - definition: Owner
      - paragraph: Seat numbers identify places in the lobby, not whose turn it is.
      - region "Lobby agreements":
        - heading "Lobby agreements" [level=3]
        - paragraph: This is a snapshot, not live updates. Refresh replaces any unsaved draft. Acceptance means agreement to the current terms only, not general readiness to play.
        - button "Refresh agreements"
        - status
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
  1   | import { expect } from '@playwright/test';
  2   | import { test } from './fixtures.ts';
  3   | import { setup } from './dealing-helpers.ts';
  4   | import { finishThroughSeats } from './successor-helpers.ts';
  5   |
  6   | test('real HTTPS/PG successor: Node-seat finished precondition; UI consent/new member, denial, lost ack and exact retry', async ({
  7   |   browser,
  8   |   origin,
  9   |   wall,
  10  | }) => {
  11  |   test.setTimeout(180000);
  12  |   let lose = false;
  13  |   const starts: { requestId: string; intent: { expected: object } }[] = [];
  14  |   const states: object[] = [];
  15  |   let actions = 0;
  16  |   const { contexts, pages } = await setup(browser, origin, wall, 2, async (page) => {
  17  |     await page.routeWebSocket('**/socket.io/**', (route) => {
  18  |       const server = route.connectToServer();
  19  |       route.onMessage((frame) => {
  20  |         if (typeof frame === 'string' && frame.startsWith('42')) {
  21  |           const t = JSON.parse(frame.slice(frame.indexOf('[')));
  22  |           if (t[0] === 'client-message' && t[1]?.intent?.type === 'start-match') starts.push(t[1]);
  23  |         }
  24  |         server.send(frame);
  25  |       });
  26  |       server.onMessage(async (frame) => {
  27  |         if (typeof frame === 'string' && frame.startsWith('42')) {
  28  |           const t = JSON.parse(frame.slice(frame.indexOf('[')));
  29  |           if (t[1]?.type === 'state') states.push(t[1]);
  30  |           if (t[1]?.type === 'action') actions++;
  31  |           if (lose && t[1]?.type === 'match-start-ack' && t[1]?.result?.type === 'started') {
  32  |             lose = false;
  33  |             await route.close();
  34  |             return;
  35  |           }
  36  |         }
  37  |         route.send(frame);
  38  |       });
  39  |     });
  40  |   });
  41  |   let driver: Awaited<ReturnType<typeof finishThroughSeats>> | undefined;
  42  |   try {
  43  |     const owner = pages[0]!;
  44  |     driver = await finishThroughSeats(pages, origin, wall);
> 45  |     await expect(owner.getByTestId('match-results')).toBeVisible();
      |                                                      ^ Error: expect(locator).toBeVisible() failed
  46  |     const oldGame = await owner.getByTestId('game-id').innerText();
  47  |     async function refresh(page = owner) {
  48  |       wall.now += 1001;
  49  |       const read = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/lobbies/state');
  50  |       await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  51  |       await read;
  52  |       await expect(page.getByText('Agreements refreshed.', { exact: true })).toBeVisible();
  53  |       await expect(
  54  |         page.getByRole('button', { name: 'Refresh agreements', exact: true }),
  55  |       ).toBeEnabled();
  56  |     }
  57  |     await refresh();
  58  |     const epoch = await owner.getByTestId('agreements-epoch').innerText();
  59  |     await owner.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
  60  |     await owner.getByRole('button', { name: 'Attempt next match', exact: true }).click();
  61  |     await expect(
  62  |       owner.getByText('The server rejected this start attempt.', { exact: false }),
  63  |     ).toBeVisible();
  64  |     await refresh();
  65  |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(epoch);
  66  |     await expect(owner.getByTestId('game-id')).toHaveText(oldGame);
  67  |     await expect(owner.getByTestId('acceptance-0')).toContainText('Accepted');
  68  |     await expect(owner.getByTestId('acceptance-1')).toContainText('Not accepted');
  69  |     await owner.getByRole('button', { name: 'Refresh owner history', exact: true }).click();
  70  |     await expect(owner.getByText('Rollback window open.', { exact: false })).toBeVisible();
  71  |     for (const page of pages) {
  72  |       await refresh(page);
  73  |       const accept = page.getByRole('button', { name: 'Accept current agreements', exact: true });
  74  |       if (await accept.isVisible()) await accept.click();
  75  |     }
  76  |     await refresh();
  77  |     for (let n = 0; n < 2; n++)
  78  |       await expect(owner.getByTestId(`acceptance-${n}`)).toContainText('Accepted');
  79  |     const context = await browser.newContext({ ignoreHTTPSErrors: true });
  80  |     contexts.push(context);
  81  |     const newcomer = await context.newPage();
  82  |     pages.push(newcomer);
  83  |     await newcomer.goto(origin);
  84  |     await newcomer
  85  |       .getByLabel('Lobby reference (required)')
  86  |       .fill(await owner.getByTestId('lobby-id').innerText());
  87  |     await newcomer.getByRole('checkbox').check();
  88  |     await newcomer.getByRole('button', { name: 'Join as a new guest' }).click();
  89  |     await expect(newcomer.getByTestId('seat-id')).toBeVisible();
  90  |     await refresh();
  91  |     const joinedEpoch = await owner.getByTestId('agreements-epoch').innerText();
  92  |     expect(BigInt(joinedEpoch)).toBe(BigInt(epoch) + 1n);
  93  |     for (let n = 0; n < 3; n++)
  94  |       await expect(owner.getByTestId(`acceptance-${n}`)).toContainText('Not accepted');
  95  |     await owner.getByRole('button', { name: 'Retry original next match', exact: true }).click();
  96  |     await expect(
  97  |       owner.getByText('The server rejected this start attempt.', { exact: false }),
  98  |     ).toBeVisible();
  99  |     await refresh();
  100 |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(joinedEpoch);
  101 |     for (const page of pages) {
  102 |       await refresh(page);
  103 |       await expect(page.getByTestId('agreements-epoch')).toHaveText(joinedEpoch);
  104 |       await page.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
  105 |       await expect(
  106 |         page.getByRole('button', { name: 'Withdraw acceptance', exact: true }),
  107 |       ).toBeVisible();
  108 |     }
  109 |     await refresh();
  110 |     for (let n = 0; n < 3; n++)
  111 |       await expect(owner.getByTestId(`acceptance-${n}`)).toContainText('Accepted');
  112 |     const actionsBeforeStart = actions;
  113 |     lose = true;
  114 |     await owner.getByRole('button', { name: 'Retry original next match', exact: true }).click();
  115 |     await expect(owner.getByTestId('connection-status')).toHaveText('uncertain');
  116 |     await owner.getByRole('button', { name: 'Connect game', exact: true }).click();
  117 |     await expect(owner.getByTestId('game-phase')).toHaveText('dealing');
  118 |     const nextGame = await owner.getByTestId('game-id').innerText();
  119 |     expect(nextGame).not.toBe(oldGame);
  120 |     await expect(
  121 |       owner.getByRole('list', { name: 'Game seat counts' }).getByRole('listitem'),
  122 |     ).toHaveCount(3);
  123 |     await expect(owner.getByTestId('fresh-peek')).toHaveCount(0);
  124 |     await expect(owner.getByTestId('final-reveal')).toHaveCount(0);
  125 |     await expect(owner.getByTestId('play-observations')).toBeEmpty();
  126 |     await expect(owner.getByTestId('penalty-transfers')).toBeEmpty();
  127 |     expect(actions, 'successor adoption and reconnect are state-only').toBe(actionsBeforeStart);
  128 |     await expect(owner.getByTestId('match-results')).toHaveCount(0);
  129 |     await refresh();
  130 |     const resetEpoch = (BigInt(joinedEpoch) + 1n).toString();
  131 |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(resetEpoch);
  132 |     for (let n = 0; n < 3; n++)
  133 |       await expect(owner.getByTestId(`acceptance-${n}`)).toContainText('Not accepted');
  134 |     await owner.getByRole('button', { name: 'Retry original next match', exact: true }).click();
  135 |     await expect(owner.getByTestId('connection-status')).toHaveText('observing');
  136 |     await expect(owner.getByTestId('game-id')).toHaveText(nextGame);
  137 |     await refresh();
  138 |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(resetEpoch);
  139 |     const attempts = starts.slice(1);
  140 |     expect(attempts).toHaveLength(4);
  141 |     for (const request of attempts) expect(request).toEqual(attempts[0]);
  142 |     expect(attempts[0]!.intent.expected).toEqual(driver.head);
  143 |     expect(states.length).toBeGreaterThan(2);
  144 |     expect(actions, 'accepted retry replays no private or public actions').toBe(actionsBeforeStart);
  145 |     // A later actual successor is started by authenticated Node administration,
```
