# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: successor-real.spec.ts >> real HTTPS/PG race: held UI next-start does not close rollback; authenticated rollback wins and stale finished head rejects without clearing consent
- Location: tests\browser\successor-real.spec.ts:183:1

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
        - /url: "#lobby=7e93cb55-1eec-4e39-b522-c0a3b0e48717"
      - term: Lobby reference
      - definition: 7e93cb55-1eec-4e39-b522-c0a3b0e48717
      - term: Your seat
      - definition: "1"
      - term: Seat reference
      - definition: 09e18185-69cd-41f3-9edd-b188a030061b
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
  146 |     // preserving the UI's original uncertain-start reference for a genuinely historical retry.
  147 |     driver.close();
  148 |     driver = await finishThroughSeats(pages, origin, wall);
  149 |     await expect(owner.getByTestId('match-results')).toBeVisible();
  150 |     for (const page of pages) {
  151 |       await refresh(page);
  152 |       await page.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
  153 |       await expect(
  154 |         page.getByRole('button', { name: 'Withdraw acceptance', exact: true }),
  155 |       ).toBeVisible();
  156 |     }
  157 |     const later = await driver.rpc(driver.peers[0]!, {
  158 |       type: 'start-match',
  159 |       lobbyId: driver.peers[0]!.lobbyId,
  160 |       expected: driver.head,
  161 |     });
  162 |     if (later.type !== 'match-start-ack' || later.result.type !== 'started')
  163 |       throw Error('Later successor not committed');
  164 |     const latestGame = later.result.gameId;
  165 |     expect(latestGame).not.toBe(nextGame);
  166 |     await expect(owner.getByTestId('game-id')).toHaveText(latestGame);
  167 |     await owner.getByRole('button', { name: 'Retry original next match', exact: true }).click();
  168 |     await expect(owner.getByTestId('connection-status')).toHaveText('observing');
  169 |     await expect(owner.getByTestId('game-id')).toHaveText(latestGame);
  170 |     expect(starts.at(-1)).toEqual(attempts[0]);
  171 |     await refresh();
  172 |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(
  173 |       (BigInt(resetEpoch) + 1n).toString(),
  174 |     );
  175 |     await expect(owner.getByTestId('play-observations')).toBeEmpty();
  176 |     await expect(owner.getByTestId('penalty-transfers')).toBeEmpty();
  177 |   } finally {
  178 |     driver?.close();
  179 |     await Promise.all(contexts.map((c) => c.close()));
  180 |   }
  181 | });
  182 |
  183 | test('real HTTPS/PG race: held UI next-start does not close rollback; authenticated rollback wins and stale finished head rejects without clearing consent', async ({
  184 |   browser,
  185 |   origin,
  186 |   wall,
  187 | }) => {
  188 |   test.setTimeout(180000);
  189 |   let release: (() => void) | null = null;
  190 |   let hold = false;
  191 |   let captured: { intent: { expected: object } } | null = null;
  192 |   const { contexts, pages } = await setup(browser, origin, wall, 2, async (page) => {
  193 |     await page.routeWebSocket('**/socket.io/**', (route) => {
  194 |       const server = route.connectToServer();
  195 |       route.onMessage((frame) => {
  196 |         if (hold && typeof frame === 'string' && frame.startsWith('42')) {
  197 |           const t = JSON.parse(frame.slice(frame.indexOf('[')));
  198 |           if (t[0] === 'client-message' && t[1]?.intent?.type === 'start-match') {
  199 |             captured = t[1];
  200 |             release = () => server.send(frame);
  201 |             return;
  202 |           }
  203 |         }
  204 |         server.send(frame);
  205 |       });
  206 |       server.onMessage((frame) => route.send(frame));
  207 |     });
  208 |   });
  209 |   let driver: Awaited<ReturnType<typeof finishThroughSeats>> | undefined;
  210 |   try {
  211 |     const owner = pages[0]!;
  212 |     driver = await finishThroughSeats(pages, origin, wall);
> 213 |     await expect(owner.getByTestId('match-results')).toBeVisible();
      |                                                      ^ Error: expect(locator).toBeVisible() failed
  214 |     for (const page of pages) {
  215 |       wall.now += 1001;
  216 |       await page.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  217 |       await page.getByRole('button', { name: 'Accept current agreements', exact: true }).click();
  218 |     }
  219 |     await owner.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  220 |     const epoch = await owner.getByTestId('agreements-epoch').innerText();
  221 |     hold = true;
  222 |     await owner.getByRole('button', { name: 'Attempt next match', exact: true }).click();
  223 |     await expect.poll(() => release !== null).toBe(true);
  224 |     expect((captured as { intent: { expected: object } } | null)?.intent.expected).toEqual(
  225 |       driver.head,
  226 |     );
  227 |     const admin = driver.peers[0]!;
  228 |     const history = await driver.rpc(admin, {
  229 |       type: 'owner-history-page',
  230 |       gameId: driver.head.gameId,
  231 |       cursor: null,
  232 |       limit: 100,
  233 |     });
  234 |     if (history.type !== 'owner-history-page' || history.result.type !== 'page')
  235 |       throw Error('No real owner history');
  236 |     expect(history.result.rollbackOpen).toBe(true);
  237 |     const action = history.result.entries.find(
  238 |       (e) => e.type === 'action' && e.action.rollbackTarget,
  239 |     );
  240 |     if (!action || action.type !== 'action') throw Error('No rollback target');
  241 |     const rollback = await driver.rpc(admin, {
  242 |       type: 'rollback',
  243 |       target: action.action.rollbackTarget,
  244 |       knowledgeWarningAcknowledged: true,
  245 |     });
  246 |     if (rollback.type !== 'command-ack') throw Error('No rollback receipt');
  247 |     expect(rollback.result.type).toBe('accepted');
  248 |     // A rollback RPC receipt is not a scheduled-capture delivery barrier. Wait
  249 |     // for the browser's actual notice/restored baseline before releasing the
  250 |     // captured stale start; otherwise a later baseline can clear its rejection
  251 |     // feedback before the DOM assertion observes it.
  252 |     await expect(owner.getByTestId('rollback-notice')).toBeVisible();
  253 |     await expect(owner.getByTestId('game-version')).toHaveText(
  254 |       String(rollback.result.head.version),
  255 |     );
  256 |     await expect(owner.getByTestId('match-results')).toHaveCount(0);
  257 |     // The serialized server rollback wins before delivery of the already-captured UI start.
  258 |     hold = false;
  259 |     (release as (() => void) | null)?.();
  260 |     await expect(
  261 |       owner.getByText('The server rejected this start attempt.', { exact: false }),
  262 |     ).toBeVisible();
  263 |     await owner.getByRole('button', { name: 'Refresh agreements', exact: true }).click();
  264 |     await expect(owner.getByTestId('agreements-epoch')).toHaveText(epoch);
  265 |     for (let n = 0; n < 2; n++)
  266 |       await expect(owner.getByTestId(`acceptance-${n}`)).toContainText('Accepted');
  267 |     const historyAfter = await driver.rpc(admin, {
  268 |       type: 'owner-history-page',
  269 |       gameId: driver.head.gameId,
  270 |       cursor: null,
  271 |       limit: 100,
  272 |     });
  273 |     if (historyAfter.type !== 'owner-history-page' || historyAfter.result.type !== 'page')
  274 |       throw Error('No post-denial history');
  275 |     expect(historyAfter.result.rollbackOpen).toBe(true);
  276 |     await expect(owner.getByTestId('game-id')).toHaveText(driver.head.gameId);
  277 |     await expect(owner.getByTestId('match-results')).toHaveCount(0);
  278 |   } finally {
  279 |     driver?.close();
  280 |     await Promise.all(contexts.map((c) => c.close()));
  281 |   }
  282 | });
  283 |
```
