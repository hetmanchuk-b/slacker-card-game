# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: game-shell.spec.ts >> owner rollback modal keeps the current private notice reachable without extending or replaying it
- Location: tests\browser\game-shell.spec.ts:185:1

# Error details

```
Test timeout of 90000ms exceeded.
```

# Page snapshot

```yaml
- generic [active]:
  - generic:
    - generic:
      - main:
        - region "Your lobby":
          - generic [ref=e1]:
            - generic [ref=e2]:
              - generic [ref=e3]: Penky
              - status [ref=e4]: disconnected
              - navigation "Game panels" [ref=e5]:
                - button "Room" [ref=e6] [cursor=pointer]
                - button "Chat" [ref=e7] [cursor=pointer]
                - button "Procedures" [ref=e8] [cursor=pointer]
                - button "Controls" [ref=e9] [cursor=pointer]
                - button "History" [ref=e10] [cursor=pointer]
            - status [ref=e11]: No current baseline was confirmed. This does not prove that the lobby has no assigned game.
            - generic [ref=e12]:
              - heading "Current game unavailable" [level=2] [ref=e13]
              - paragraph [ref=e14]: Reconnect for an authorized baseline. No action is replayed.
            - status
            - dialog "Game panel" [ref=e15]:
              - button "Close panel" [ref=e17] [cursor=pointer]
              - generic "Current game feedback" [ref=e18]:
                - status [ref=e19]: Draw accepted.
                - status [ref=e20]: Move accepted as an in-game violation.
              - generic [ref=e21]:
                - generic [aria-hidden] [ref=e22]: "1"
                - status [ref=e23]: Lobby confirmed. You are its owner.
                - link "Open lobby in another tab" [ref=e24] [cursor=pointer]:
                  - /url: "#lobby=78f07cde-79ef-44d1-9e00-183c99814806"
                - generic [ref=e25]:
                  - term [ref=e26]: Lobby reference
                  - definition [ref=e27]: 78f07cde-79ef-44d1-9e00-183c99814806
                  - term [ref=e28]: Your seat
                  - definition [ref=e29]: "1"
                  - term [ref=e30]: Seat reference
                  - definition [ref=e31]: 48d17a86-40d6-4599-8500-ba1de25ae1cc
                  - term [ref=e32]: Role
                  - definition [ref=e33]: Owner
                - paragraph [ref=e34]: Seat numbers identify places in the lobby, not whose turn it is.
                - region "Lobby agreements" [ref=e35]:
                  - heading "Lobby agreements" [level=3] [ref=e36]
                  - paragraph [ref=e37]: This is a snapshot, not live updates. Refresh replaces any unsaved draft. Acceptance means agreement to the current terms only, not general readiness to play.
                  - button "Refresh agreements" [ref=e38] [cursor=pointer]
                  - status
                - heading "Game connection" [level=3] [ref=e39]
                - generic [ref=e40]:
                  - button "Connect game" [ref=e41] [cursor=pointer]
                  - button "Disconnect game" [disabled] [ref=e42]
                  - button "Retry original first start" [disabled] [ref=e43]
                - paragraph [ref=e44]: Resync uses a fresh connection to fence old packets. No offline commands or missed observations are replayed. First-start retries keep the original ID and null expected head. Refresh agreements before a new start.
              - generic [ref=e45]:
                - heading "HTML table controls" [level=3] [ref=e46]
                - paragraph [ref=e47]: No current game baseline is displayed. Reconnect/resync to confirm it.
                - heading "Cards and dealing" [level=4] [ref=e49]
                - heading "Table and play" [level=4] [ref=e51]
              - generic [ref=e52]:
                - region "Claims and voting" [ref=e53]:
                  - heading "Claims and voting" [level=3] [ref=e54]
                  - status
                  - form "Submit violation claim" [ref=e55]:
                    - group "Report a violation" [ref=e56]:
                      - generic [ref=e58]: Accused seat (required)
                      - combobox "Accused seat (required)" [disabled] [ref=e59]:
                        - option "Choose accused seat" [disabled] [selected]
                      - generic [ref=e60]: Reason (required)
                      - textbox "Reason (required)" [disabled] [ref=e61]
                      - generic [ref=e62]: Evidence type
                      - combobox "Evidence type" [disabled] [ref=e63]:
                        - option "Spoken episode" [disabled] [selected]
                        - option "Retained chat message" [disabled]
                        - option "Observed action" [disabled]
                      - generic [ref=e64]: Exact spoken episode key (required)
                      - textbox "Exact spoken episode key (required)" [disabled] [ref=e65]
                      - paragraph [ref=e66]: Enter the exact key manually. No key is generated, inferred, suggested or reused. Only a deliberate manual entry can refer to the same episode again.
                      - paragraph [ref=e67]: Retention or visibility does not mean evidence is still eligible. The server determines original author, scope and deadline; boundary races can technically reject a claim.
                      - button "Submit claim" [disabled] [ref=e68]
                  - status
                  - status
                - generic [ref=e69]:
                  - heading "Penalty contribution" [level=4] [ref=e70]
                  - status
              - region "Retained lobby chat" [ref=e72]:
                - heading "Retained lobby chat" [level=3] [ref=e73]
                - paragraph [ref=e74]: "Uses the shared game connection, even when game visibility is denied. No live push: load pages explicitly. This mounted lobby retains an uncertain message ID/text in memory only; keep the tab open to retry. Agreements remain separately accessible."
                - status
                - form "Retained lobby chat" [ref=e75]:
                  - text: Chat message (required)
                  - textbox "Chat message (required)" [ref=e76]
                  - button "Post chat message" [disabled] [ref=e77]
                - generic [ref=e78]:
                  - button "Read chat from beginning" [disabled] [ref=e79]
                  - button "Read next chat page" [disabled] [ref=e80]
                - paragraph [ref=e81]: "History cursor: 0. A short page does not prove completion. Each page replaces the previous page; post replies never advance this cursor."
                - list
              - generic [ref=e82]:
                - region "Owner metadata timeline" [ref=e83]:
                  - heading "Owner metadata timeline" [level=3] [ref=e84]
                  - paragraph [ref=e85]: Current match only. No card previews or ballot choices. Selection does not execute rollback.
                  - button "Refresh owner history" [disabled] [ref=e86]
                  - status [ref=e87]: "History: uncertain. 0 records loaded. Refresh owner history to explicitly restart."
                - region "Owner rollback" [ref=e88]:
                  - heading "Owner rollback" [level=4] [ref=e89]
                  - button "Review selected rollback" [disabled] [ref=e90]
                  - status [ref=e91]: "Rollback: none."
                  - paragraph [ref=e92]: Retry references exist only while this page is mounted. Reload loses an uncertain rollback reference; inspect fresh history and state before any new attempt. A technical acknowledgment is not the restored baseline.
```