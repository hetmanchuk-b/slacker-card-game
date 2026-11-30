# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: rollback.spec.ts >> explicit engine/projector wire fixture scenario 17: rollback restores table order, private hands, N and turn
- Location: tests\browser\rollback.spec.ts:137:1

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [active]:
  - generic:
    - generic:
      - main:
        - region "Your lobby":
          - generic [ref=f1e1]:
            - generic [ref=f1e2]:
              - generic [ref=f1e3]: Penky
              - status [ref=f1e4]: disconnected
              - navigation "Game panels" [ref=f1e5]:
                - button "Room" [ref=f1e6] [cursor=pointer]
                - button "Chat" [ref=f1e7] [cursor=pointer]
                - button "Procedures" [ref=f1e8] [cursor=pointer]
                - button "Controls" [ref=f1e9] [cursor=pointer]
                - button "History" [ref=f1e10] [cursor=pointer]
            - status [ref=f1e11]: No current baseline was confirmed. This does not prove that the lobby has no assigned game.
            - generic [ref=f1e12]:
              - heading "Current game unavailable" [level=2] [ref=f1e13]
              - paragraph [ref=f1e14]: Reconnect for an authorized baseline. No action is replayed.
              - button "Connect game" [ref=f1e15] [cursor=pointer]
            - generic "Current game feedback"
            - status
```