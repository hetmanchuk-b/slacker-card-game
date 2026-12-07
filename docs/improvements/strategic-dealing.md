# Penky — Strategic Initial Card Distribution

## 1. Objective and scope

Replace the existing sequential dealing procedure with a strategic initial card distribution phase.

Players influence the quantity and quality of their own starting cards and those of their opponents.

The new phase precedes the existing main gameplay phase.

This specification supersedes conflicting requirements in `docs/game-rules.md` and `docs/improvements/playtest-v1.md`.

Preserve unrelated gameplay mechanics and existing architectural guarantees.

## 2. Lobby settings

Add a checkbox to the lobby creation form:

- Label: `Допустить бескозырную партию`
- Default: checked.

This setting determines how trump is selected when the last drawn card is a spade.

Do not modify deck composition, constrain shuffling or redeal cards based on this setting.

## 3. Automatic initial distribution

Use the existing deck of 36 unique cards and the supported range of two to eight players.

At match initialization:

1. Shuffle the deck.
2. Automatically distribute two face-down stumps to every player.
3. Automatically distribute one additional card to every player's hand.
4. Keep the remaining cards in the shared face-down deck.
5. Randomly select the first player of the strategic distribution phase.
6. Deliver the existing one-time private first-turn notification.

Players do not manually draw their initial three cards.

The remaining deck contains `36 - 3N` cards, where N is the number of players.

## 4. Card visibility

During strategic distribution, every participant has the same card visibility.

All players can see:

- The top card of every player's hand pile, including their own.
- The number of cards in each player's hand pile.
- The currently drawn card awaiting placement.

Cards beneath the top card of a hand pile are hidden from everyone, including their owner.

Stumps remain face-down.

Cards remaining in the shared deck remain hidden.

The order of cards within each hand pile is significant during this phase.

Players cannot inspect, reorder or otherwise reveal cards beneath the top card.

After strategic distribution finishes, restore normal private hand visibility.

Players may remember previously revealed cards. Do not attempt to erase knowledge obtained through legitimate public observations.

## 5. Rank sequence

Placement eligibility depends exclusively on rank.

Suit and trump have no effect on placement.

Use the following cyclic sequence:

`6 → 7 → 8 → 9 → 10 → J → Q → K → A → 6`

A drawn card is compatible with a hand pile if its rank is exactly one step above that pile's current top card.

Examples:

| Drawn card | Required top rank |
|---|---|
| 7 | 6 |
| 8 | 7 |
| J | 10 |
| Q | J |
| K | Q |
| A | K |
| 6 | A |

Cards of different suits may be placed on each other.

## 6. Strategic distribution turns

Turns proceed clockwise.

During their turn, a player:

1. Draws one card from the shared deck.
2. Examines the top cards of all players' hand piles.
3. Selects a destination.
4. Places the drawn card according to the following rules.

Only one drawn card may await placement at a time.

### 6.1. Compatible destinations exist

If at least one compatible hand pile exists:

- The player must place the card on a compatible pile.
- All players' hand piles are considered, including the drawing player's own pile.
- If several compatible piles exist, the player freely chooses among them.
- The selected pile receives the card.
- The placed card becomes its new top card.
- The drawing player retains their turn and draws another card.

Placing a card on one's own compatible pile does not end the turn.

The player cannot choose an incompatible destination merely because they want to retain a valuable card.

### 6.2. No compatible destinations exist

If no compatible pile exists:

- The player must place the drawn card into their own hand pile.
- The placed card becomes the new top card.
- The turn passes clockwise to the next player.

The player must perform this placement manually.

Do not automatically place the card into their hand.

### 6.3. Turn continuation

A player's turn continues until:

- They legally place a card into their own hand because no compatible destination exists; or
- Strategic distribution finishes because the deck is exhausted and the final drawn card has been legally placed.

### 6.4. Example

Initial top cards:

- Player A: 7.
- Player B: Q.
- Player C: A.
- Player D: 9.

It is Player A's turn.

1. Player A draws K and places it on Player B's Q.
2. Player A draws 6 and places it on Player C's A.
3. Player A draws 8 and places it on their own 7.
4. Player A draws J. No player has a 10 on top.
5. Player A places J into their own hand.
6. The turn passes to Player B.

All four placements are legal. Only the final placement ends Player A's turn.

## 7. Interface and interaction

Use the existing game table presentation where compatible.

During strategic distribution:

- Display the shared face-down deck.
- Display each player's hand as a pile with one visible top card.
- Display each player's two face-down stumps.
- Display the currently drawn card separately in a public central position.

The drawing player takes a card by clicking the shared deck.

The player places the drawn card by clicking the intended player's seat or hand-pile destination.

Do not require dragging.

Do not highlight compatible destinations.

Do not provide hints about whether a destination is legal.

Do not automatically select a destination.

Do not display a persistent current-turn indicator.

Preserve the existing one-time private first-turn notification.

Players must independently follow the turn order and identify compatible destinations.

Provide equivalent accessible controls without revealing additional gameplay information.

## 8. Violations

### 8.1. Invalid placement

An invalid placement occurs when a player attempts to:

- Place a drawn card on an incompatible pile while at least one compatible destination exists.
- Place a card into another player's hand when no compatible destinations exist.
- Place a card into their own incompatible pile while a compatible destination exists elsewhere.

On invalid placement:

- Reject the placement.
- Keep the drawn card in its public pending position.
- Do not modify any hand pile.
- Register an automatic penalty (По плохой).
- Defer penalty contribution until strategic distribution finishes.
- Preserve the current player's turn.
- Allow the player to attempt placement again.

Each distinct invalid placement attempt constitutes a separate violation.

Repeated delivery of the same command must not create additional penalties.

### 8.2. Drawing while a card awaits placement

If the current player clicks the deck while their drawn card still awaits placement:

- Ignore the action.
- Do not draw another card.
- Do not assign a penalty.
- Do not change the turn.

### 8.3. Out-of-turn drawing

Preserve the existing out-of-turn drawing violation:

- Return the incorrectly drawn card to a random position in the remaining deck.
- Register a deferred automatic penalty.
- Preserve the correct player's turn.
- Preserve existing card-visibility and deterministic randomness guarantees for this violation.

An illegally drawn and returned card does not count as a successfully distributed card for trump selection.

### 8.4. Deferred penalties

All automatic penalties accumulated during strategic distribution are executed before the main gameplay phase begins.

Preserve the existing deferred-penalty ordering and contribution rules unless explicitly superseded.

## 9. Manual penalty voting

Manual penalty requests are permitted during strategic distribution.

A request may be initiated only between completed card placements and the next draw, when no card awaits placement.

Do not permit manual penalty requests while:

- Automatic initial distribution is in progress.
- A drawn card awaits placement.
- Another vote is active.
- Another incompatible procedure is active.

Preserve the manual penalty voting requirements established in Playtest Improvements v1, except for its previous prohibition on voting during dealing.

Starting a vote pauses strategic distribution.

Publicly visible top cards remain visible during voting.

Do not reveal hidden cards during the procedure.

If the vote succeeds, defer penalty contribution until strategic distribution finishes.

After voting resolves, resume the same distribution turn.

Voting must not consume a distribution turn or change the card order.

## 10. Trump determination

Determine trump from the sequence of successfully drawn and legally placed cards during strategic distribution.

The relevant sequence is the actual chronological order of successful distribution, not the original shuffled deck order.

### 10.1. No-trump matches allowed

When the lobby setting allows no-trump matches:

- If the last successfully distributed card is hearts, diamonds or clubs, its suit becomes trump.
- If the last successfully distributed card is a spade, the match has no trump.

### 10.2. No-trump matches prohibited

When the lobby setting does not allow no-trump matches:

- If the last successfully distributed card is not a spade, its suit becomes trump.
- If the last successfully distributed card is a spade, search backward through the successful distribution sequence.
- The most recently distributed non-spade card determines trump.
- Skip any number of consecutive spades.

Example:

`8♥ → K♠ → 7♠ → A♠`

If no-trump matches are prohibited, hearts become trump.

Do not reshuffle, replace, swap or redeal cards to determine trump.

### 10.3. Trump reveal

After strategic distribution finishes, publicly display the card that determined trump for 10 seconds.

For an allowed no-trump match, display the final spade as the card determining the no-trump result.

Preserve the existing reveal suspension, remaining-time recovery and privacy behavior.

The revealed card remains in its assigned hand.

The reveal must not move or duplicate the card.

Do not display a permanent trump indicator or introduce a public historical trump record.

### 10.4. Main-phase starting player

The player who legally drew the final card of the shared deck starts the main gameplay phase.

This is independent of:

- Which player received the final card.
- Which card determined trump.
- Which player drew the trump-determining card.

## 11. Transition to main gameplay

After the final drawn card has been legally placed:

1. Finish strategic distribution.
2. Restore normal private hand visibility.
3. Determine trump.
4. Publicly reveal the trump-determining card for 10 seconds.
5. Execute accumulated deferred penalties.
6. Start the first main gameplay round.

The first main gameplay round starts with the player who legally drew the final card.

Do not start ordinary gameplay before all required preceding procedures have completed.

Preserve the existing main gameplay mechanics, including stump-opening eligibility, card-beating rules, round completion and player elimination.

## 12. Bot behavior

Bots must participate in strategic distribution when controlling a player seat.

Use the following initial strategy:

1. Draw when it is the bot's turn.
2. Determine compatible destinations using permitted public observations.
3. If at least one opponent has a compatible pile, place the card on an opponent's pile.
4. If several opponents have compatible piles, choose one using the existing deterministic randomness mechanism.
5. If only the bot's own pile is compatible, place the card there and continue the turn.
6. If no compatible pile exists, place the card into the bot's own pile and end the turn.

Bots must not inspect hidden cards or future deck contents.

Preserve existing bot takeover, human reconnection and authorized observation contracts.

Do not introduce advanced strategic AI as part of this iteration.

## 13. Architectural requirements

Implement strategic distribution as an authoritative game phase.

The client must not determine legal destinations, assign penalties, advance turns or select trump authoritatively.

Preserve:

- Conservation of all 36 unique cards.
- Deterministic event replay.
- Atomic server actions and durable state transitions.
- Idempotent command processing.
- Viewer-specific privacy guarantees.
- Reconnect and restart recovery.
- Administrative rollback during unfinished matches.
- Existing timer and suspension behavior.
- Authorized bot observations.
- Existing transport and resource limits.

The public pending card must be represented consistently in the authoritative card-location model.

Update existing invariants where they conflict with the new phase.

Do not expose hidden hand cards through snapshots, events, motion payloads, history or debug responses.

Do not introduce unrelated architectural redesigns.

## 14. Acceptance criteria

### Initial distribution

- Two face-down stumps and one hand card are automatically assigned to every player.
- Correct deck size is retained for every supported player count.
- First distribution player is randomly selected.
- The existing private first-turn notification works.

### Placement

- All nine cyclic rank relationships work.
- Suit does not affect placement.
- Every player's pile is considered, including the actor's own.
- Legal placement on a compatible pile retains the turn.
- Forced self-placement without compatible destinations ends the turn.
- Multiple compatible destinations allow free selection.
- Only one card can await placement.

### Violations and voting

- Invalid placement leaves the pending card and all hand piles unchanged.
- Every distinct invalid attempt registers one deferred penalty.
- Duplicate commands cannot multiply penalties.
- Repeated drawing by the current player while placement is pending is ignored.
- Existing out-of-turn drawing consequences are preserved.
- Manual voting is permitted between draws.
- Manual voting is prohibited while placement is pending.
- Successful votes produce deferred penalties.
- Voting resumes the same distribution turn.

### Privacy

- Every participant receives identical authorized card visibility during distribution.
- Hidden cards beneath the top card are inaccessible even to their owner.
- The currently drawn card is public.
- Stumps and remaining deck cards stay hidden.
- Ordinary private hand visibility is restored before main gameplay.

### Trump and main-phase transition

- No-trump matches are allowed by default.
- A final non-spade determines trump normally.
- A final spade produces a no-trump match when allowed.
- When no-trump matches are prohibited, consecutive trailing spades are skipped.
- The correct trump-determining card is revealed.
- The reveal lasts 10 seconds under existing timer semantics.
- All deferred penalties execute before main gameplay.
- The final legal drawing player starts the main phase regardless of card recipient.

### Recovery and verification

- Reconnection while a card awaits placement restores the exact authorized state.
- Recovery does not duplicate cards, penalties or commands.
- Rollback restores pile order, pending card, turn, deck, distribution history and applicable procedures.
- Bot takeover correctly continues an interrupted distribution turn.
- Existing main gameplay regressions remain covered.
- Verify relevant repository, PostgreSQL and browser behavior.

## 15. Implementation planning

Before implementation, inspect the current engine, runtime, protocol, persistence, bot and presentation contracts.

Proposed implementation increments:

| ID | Scope |
|---|---|
| SD-01 | Rule amendments, state model and scenario definitions |
| SD-02 | Automatic initial distribution |
| SD-03 | Strategic drawing, placement and turn transitions |
| SD-04 | Violations, deferred penalties and manual voting |
| SD-05 | Trump determination and main-phase transition |
| SD-06 | Public/private visibility and game table interaction |
| SD-07 | Bot behavior, recovery and integration verification |

Validate these boundaries against the existing code.

Split large increments only where necessary.

Coordinate dependencies with Playtest Improvements v1, particularly lobby settings, manual penalty voting and presentation changes.

Use the existing documentation and branch/PR workflow. Do not introduce mandatory external task trackers.

Preserve one authoritative source per requirement.

Do not deploy without explicit approval.

## 16. Completion criteria

The iteration is complete when:

- All approved requirements are implemented.
- Affected gameplay rules, scenarios and technical contracts are updated.
- Applicable verification gates pass.
- Independent review is complete.
- No known critical gameplay, privacy, security or recovery defect remains.
- Real multiplayer playtesting confirms the new distribution mechanics.
- The product owner accepts the iteration.