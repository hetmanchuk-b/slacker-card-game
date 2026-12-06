# Penky — Playtest Improvements v1

## 1. Objective and scope

Improve Penky based on feedback from real multiplayer playtesting.

This specification contains product-owner-approved requirements for the next development iteration.

Preserve existing gameplay mechanics, authoritative server architecture, privacy, security, deterministic replay, persistence and recovery unless explicitly superseded by this specification.

Do not reopen completed development stages or introduce unrelated features, architectural changes or speculative optimization.

## 2. PT-01 — Verbal rule presets

### Requirements

Replace configurable pre-game verbal rules with predefined rule presets.

Remove the separate verbal-rule acceptance procedure. Players do not need to explicitly confirm verbal rules before playing.

The lobby creator selects a preset during lobby creation. The selected preset cannot be changed afterward, including between successive matches in the same lobby.

Initially support two presets:

| Preset | Rules |
|---|---|
| Hard (Сложный) | No names, no profanity, no numbers, no mention of "того самого" |
| Easy (Простой) | No profanity |

Hard is selected by default.

Keep preset definitions centralized and maintainable because their contents will evolve in future iterations. Do not introduce a general-purpose rule configuration framework.

Display the selected preset name and its full contents:

- During lobby creation.
- On the lobby page.
- During a match, through a dedicated button.

Players may initiate manual penalty voting for any reason, regardless of the selected verbal rules.

### Acceptance criteria

- Both presets can be selected when creating a lobby.
- Hard is the default.
- The selected preset remains immutable throughout the lobby lifecycle.
- No separate verbal-rule acceptance is required.
- All participants see the same selected preset and rule contents.
- Automatic game-rule enforcement remains unchanged unless explicitly required.

## 3. PT-02 — Lobby lifecycle and management

### 3.1. Lobby creation

An authenticated player can create a lobby with:

- Optional name.
- Verbal rule preset.
- Maximum participant count.
- Optional lobby PIN.

Lobby names have a maximum length of 40 characters.

If no name is provided, generate a default name using the selected preset and creator's display name, respecting the length limit.

Example: `Сложный — Александр`.

The maximum participant count defaults to eight and remains within the existing supported player-count range.

Lobby PINs contain exactly four decimal digits. Leading zeros and simple combinations such as `0000`, `1111` and `1234` are valid.

Lobby PINs are separate from account authentication PINs.

### 3.2. Lobby membership

A player may belong to only one lobby at a time.

Membership and capacity must be enforced authoritatively by the server.

Players cannot join started or full lobbies.

Temporarily disconnected pre-game members retain their membership and occupied places until they reconnect, explicitly leave or are removed by the owner.

When the last member leaves, delete the lobby.

### 3.3. Lobby access and invitations

Support open and PIN-protected lobbies.

Both types are discoverable on the All Games page when eligible.

Joining a protected lobby through the normal discovery flow requires its PIN.

Support dedicated invitation links containing cryptographically unpredictable invitation tokens.

A valid invitation link permits joining a protected lobby without entering its PIN.

An ordinary lobby URL must not bypass PIN protection.

Invitation tokens must not expose account credentials, lobby PINs or privileged owner authorization.

Use appropriate server-side validation, expiration or invalidation policy and rate limiting. Document the chosen token lifecycle.

A valid invitation does not bypass authentication, capacity limits, existing membership restrictions or match-state restrictions.

### 3.4. Lobby ownership

The creator initially owns the lobby.

The owner can:

- Remove other players before a match starts.
- Transfer ownership to another member.
- Change the lobby PIN.
- Change maximum participant count.
- Start a match.
- Delete the lobby.

Maximum participant count cannot be reduced below current membership.

Lobby name and verbal rule preset cannot be changed after creation.

Changing the PIN or capacity does not reset player readiness.

A removed player may immediately join again if ordinary access and capacity requirements permit.

On manual ownership transfer:

- The selected member becomes the owner.
- The former owner becomes an ordinary member.
- The former owner's readiness becomes Not Ready.
- The new owner is exempt from readiness requirements.

The owner does not have an ordinary Leave Lobby button.

To leave without deleting the lobby, the owner transfers ownership and then leaves as an ordinary member.

Temporary disconnection does not remove ownership.

For lifecycle transitions that legitimately remove the owner, transfer ownership to the remaining member who joined earliest.

Deleting a lobby before a match starts returns all connected members to the All Games page.

Preserve server-side owner authorization and reject stale or unauthorized owner commands.

### 3.5. Readiness

Ordinary members have Ready and Not Ready states.

The owner does not need to mark themselves Ready.

All ordinary members must be Ready before the owner can start a match.

A temporarily disconnected pre-game member becomes Not Ready.

The owner starts a match explicitly. Do not start automatically when everyone becomes Ready.

A match may start below maximum lobby capacity, provided the actual player count satisfies existing minimum-player requirements and all ordinary members are Ready.

No separate verbal-rule acceptance is required.

Validate readiness, membership, ownership and start eligibility atomically on the server.

### Acceptance criteria

- Lobby creation and membership constraints are enforced server-side.
- Open, PIN-protected and invitation-based joining work correctly.
- Lobby settings can only be changed by the current owner.
- Immutable settings cannot be changed.
- Concurrent joins cannot exceed capacity.
- A player cannot acquire membership in multiple lobbies.
- Ownership transfer, removal and deletion behave as specified.
- Disconnected members retain their places but lose readiness.
- The owner can start an eligible match without filling every available place.
- Existing authorization, persistence and recovery guarantees remain intact.

## 4. PT-03 — Application navigation and lobby UI

### 4.1. Primary screens

The application has exactly four primary screens:

1. Authentication.
2. All Games.
3. Lobby.
4. Game.

Each screen has a distinct URL.

Support normal browser navigation, refresh and direct links.

Use the smallest sufficient routing solution compatible with the existing frontend.

The Game screen includes match results and all in-game procedures. These are not additional primary pages.

### 4.2. Shared layout

Authentication, All Games and Lobby use a shared application layout.

The shared layout contains a header with a Sign Out action when the user is authenticated.

The Game screen retains its dedicated fullscreen game layout.

Signing out must not bypass existing membership, active-match or recovery restrictions.

### 4.3. All Games page

Display:

- Create Lobby button.
- Refresh List button.
- Table of available lobbies.

Each table row contains:

- Lobby name.
- Current owner display name.
- Current and maximum participant count.
- Lock icon if PIN-protected.
- Join button.

Display eligible lobbies whose matches have not started and which have available places.

Do not display started or full lobbies.

Both open and PIN-protected eligible lobbies appear.

Sort newest lobbies first.

Automatically update the list when relevant lobby state changes:

- Creation or deletion.
- Player joining or leaving.
- Relevant settings changes.
- Match start.
- Lobby becoming available again after a match.

Retain manual refresh.

Expose only permitted lobby discovery metadata. Never expose PINs, invitation secrets or private game state.

### 4.4. Create Lobby interface

Present a creation form containing:

- Optional lobby name.
- Preset selection, Hard by default.
- Maximum participant count, eight by default.
- Optional PIN protection.
- Create action.

Display preset descriptions before selection.

Use the default generated lobby name when no explicit name is supplied.

Validate settings and display actionable errors.

### 4.5. Dedicated lobby page

Display the lobby header and selected preset name with its full rule contents.

Display all members, including temporarily disconnected members.

For each member, show:

- Display name.
- Owner indicator where applicable.
- Ready or Not Ready status where applicable.
- Connection status.
- Relevant post-match status.

For the owner, each other member has a context menu containing:

- Remove Player.
- Transfer Ownership.

Provide the following actions:

| Action | Availability |
|---|---|
| Copy Invitation Link | Lobby members |
| Ready / Not Ready | Ordinary members |
| Start Match | Owner |
| Leave Lobby | Ordinary members |
| Delete Lobby | Owner |

Provide owner-only controls for changing the PIN and maximum participant count.

Do not provide controls for changing the lobby name or preset.

After a successful authoritative match start, connected participants automatically enter the Game screen.

### 4.6. Routing and membership restoration

After authentication:

- Restore an active match if the player belongs to one.
- Restore existing pre-game lobby membership where applicable.
- Otherwise navigate to All Games.

Refreshing a pre-game lobby restores the same lobby.

Opening a different lobby link while belonging to a pre-game lobby offers the player a way to leave the current lobby first.

For owners, respect ownership transfer or lobby deletion requirements before leaving.

Opening another lobby link during an active match returns the player to their current match.

Players cannot leave an unfinished match to join another lobby.

Browser navigation must not bypass authoritative membership or match restrictions.

### Acceptance criteria

- All four screens have working distinct URLs.
- Direct links and refresh work correctly.
- The shared layout is not displayed during gameplay.
- The lobby list updates automatically and manually.
- PIN protection and invitation joining work through the actual interface.
- Lobby controls reflect authoritative permissions.
- Ready and connection indicators remain synchronized.
- Existing authentication and active-match restoration remain functional.
- Desktop and supported narrow layouts remain usable.

## 5. PT-04 — Match results and return to lobby

### 5.1. Results popup

When a match finishes, display a popup on the Game screen containing:

- The losing player's name.
- The number of cards remaining in the losing player's hand.
- A visible 60-second countdown.
- Return to Lobby button (В лобби).
- Exit button (Выйти).

Remove additional player-facing post-match result details and post-match history viewing.

Disable owner rollback after match completion.

Preserve authorized history and rollback functionality during unfinished matches.

Internal authoritative history required for correctness, persistence and recovery must not be removed merely because post-match history is no longer exposed to users.

### 5.2. Post-match decision window

Each participant has 60 seconds to choose Return to Lobby or Exit.

The decision window is server-authoritative.

Return to Lobby:

- Returns the player to the same lobby.
- Preserves the lobby name, PIN, capacity and selected preset.
- Retains lobby membership.

Exit:

- Removes the player from lobby membership.
- Navigates to All Games.

Participants who close their browser or disconnect while awaiting a post-match decision leave the lobby.

Participants who have not made a decision within 60 seconds automatically leave.

Handle refresh, disconnect detection and deadline races consistently with the existing connection model.

Automatic departure must not depend solely on browser timers or unload events.

### 5.3. Subsequent matches

Reset readiness after match completion.

Players who return to the lobby can invite new participants.

New players may join when capacity and access restrictions permit, even while previous participants are deciding whether to return or exit.

Players who have not yet made their decision retain their places until they return or leave.

Lobby members can see who remains on the results screen.

A subsequent match cannot start until:

- All previous match participants have resolved their post-match decisions.
- The actual remaining participant count satisfies existing minimum requirements.
- All ordinary members are Ready.
- The current owner explicitly starts the match.

If the owner exits, disconnects while deciding or reaches the decision deadline without responding, transfer ownership to the earliest-joined remaining member.

Delete the lobby when no members remain.

Preserve independent authoritative match identities and prevent stale commands from a completed match affecting its successor.

### Acceptance criteria

- The results popup displays only the required result information and controls.
- The decision countdown is visible and authoritative.
- Return and exit actions work correctly.
- Decision expiry and disconnection remove unresolved members.
- Ownership transfer works after the match.
- Players can invite and admit new members before all decisions resolve.
- The next match remains blocked until every prior participant resolves their decision.
- Post-match rollback and player-facing history are unavailable.
- A complete subsequent match can be started in the same lobby.

## 6. PT-05 — Manual penalty requests and voting

### 6.1. Player context menu

During a match, clicking another player's seat opens a context menu.

Initially, the menu contains one action:

- По плохой.

Selecting this action opens a confirmation popup containing:

- Target player's name.
- Optional reason input.
- Confirm action.
- Cancel action.

The initiator may cancel before submitting the request.

Once submitted and voting starts, the initiator cannot withdraw it.

Remove the old manual claim submission and withdrawal interface.

### 6.2. Request eligibility

A human player may initiate a manual penalty request against another human player regardless of whose turn it is.

Requests against bots are not permitted.

Requests may be submitted for any reason, including reasons unrelated to verbal rules.

An empty reason is valid.

Requests are permitted only during ordinary active gameplay.

Do not permit new requests during:

- Dealing.
- An existing vote.
- Penalty contribution.
- The three-second discard delay.
- Another suspended or incompatible game procedure.

Only one vote may be active at a time.

Do not queue multiple manual penalty votes.

A new vote against the same player may be initiated immediately after a previous negative result, provided normal eligibility requirements are met.

Preserve existing authoritative vote-result rules except for explicitly approved changes.

### 6.3. Voting behavior

Starting a vote pauses ordinary gameplay.

The initiating player's vote is automatically Yes.

The accused player cannot vote.

Other eligible players vote using the existing authoritative eligibility and decision rules.

Preserve the existing voting duration and timeout outcome semantics.

Display a visible voting countdown.

### 6.4. Voting popup

For eligible voters, display:

- Accused player's name.
- Initiating player's name.
- Reason, if provided.
- Remaining voting time.
- Yes button.
- No button.

Do not allow an eligible voter to dismiss the popup without voting.

The accused player sees an informational version of the popup without voting buttons.

The initiator immediately returns to the game table because their vote is already recorded.

After voting, a voter returns to the game table.

For players who have already voted, display a clear indication that gameplay is paused because voting is in progress.

Do not display other players' individual votes.

Do not display a separate voting-result popup or vote totals.

When the vote resolves, resume gameplay or enter the existing penalty contribution procedure according to the authoritative result.

### Acceptance criteria

- A valid request can be initiated from another human player's seat.
- Empty reasons are accepted.
- Invalid targets and incompatible game states are rejected.
- Concurrent submissions cannot create multiple active votes.
- The initiator's Yes vote is recorded automatically.
- The accused cannot vote.
- Eligible voters receive the required popup and countdown.
- Voters cannot dismiss the popup to bypass voting.
- Submitted votes close the voting popup for that voter.
- The paused-state indication is clear.
- Existing vote privacy, timeout and result guarantees remain intact.
- Reconnect and recovery do not duplicate votes or extend deadlines incorrectly.

## 7. PT-06 — Simplified penalty contribution popup

Apply the simplified presentation to every penalty contribution procedure, including automatically assigned penalties and penalties resulting from manual voting.

Display:

- Penalty title.
- Penalized participant's name.
- Reason, if available.
- Concise card-selection instruction where applicable.
- Reject or Refuse action where permitted by existing rules.

Suggested instruction: `Выберите карту, которую хотите отдать`.

Do not display the 60-second penalty contribution countdown.

The authoritative 60-second timeout remains unchanged.

After a player submits their contribution or permitted refusal, display a concise waiting state such as `Ожидание других игроков`.

Omit the reason element entirely when no reason is available.

Remove unnecessary explanatory text and repeated information.

Preserve access to the player's hand, applicable private-peek dismissal, eligible refusal, accessibility and native fallback.

### Acceptance criteria

- Every penalty type uses the simplified presentation.
- No contribution countdown is visible.
- The underlying 60-second timeout still works.
- Players can select and submit their cards.
- Permitted refusals remain available.
- The waiting state appears after the player's response.
- The procedure completes immediately when all required responses are received.
- Privacy, suspension, remaining-time recovery and atomic contribution guarantees are preserved.

## 8. PT-07 — Three-second discard delay

When an accepted play triggers a discard:

- Keep the complete public pile, including the triggering card, visible on the table.
- Wait three seconds.
- Perform the discard transition.

Do not display a countdown.

During the three-second interval, ordinary gameplay is blocked.

Attempted gameplay actions during the delay must not modify game state or trigger penalties.

Do not queue these attempts for later execution.

The delay must be authoritative, not merely a client animation or arbitrary frontend timeout.

Preserve the applicable timer, persistence, restart, reconnect, rollback, privacy and deterministic replay contracts.

The table must correctly render the remaining pile state when a player reconnects during the delay.

Do not permit manual penalty voting during the discard delay.

Use the existing runtime and motion architecture where compatible. Avoid additional general-purpose scheduling frameworks.

Identify any rule-ordering interactions involving match completion before implementation, and preserve existing result semantics unless a product decision is required.

### Acceptance criteria

- The triggering card remains visible with the pile for three seconds.
- No countdown is displayed.
- Ordinary gameplay cannot advance during the interval.
- Attempts during the delay do not trigger penalties or mutate state.
- The discard transition occurs once.
- Reconnect, rollback and restart do not duplicate or incorrectly reset the transition.
- Supported browser presentations remain synchronized with authoritative state.

## 9. Existing data compatibility

Preservation of pre-existing test data is not required.

The product owner explicitly accepts that:

- Existing test accounts and account PIN credentials do not need to survive the update.
- Old test matches and lobby data do not need to survive.
- Legacy test-history formats do not need to remain readable.

Prefer the simplest correct current implementation over maintaining obsolete development formats.

Preserve deterministic replay, persistence, security and recovery for new data.

Do not interpret this compatibility decision as permission to perform destructive operations.

Any actual database reset, account deletion, storage removal or deployment migration requires a separate operator-approved execution plan.

Never run destructive tests against deployment or valuable databases.

## 10. Cross-cutting requirements

Follow AGENTS.md and the collaboration policy.

Preserve:

- Authoritative server-side rules and identity.
- Private viewer-specific projections.
- Atomic persistence and publication ordering.
- Deterministic replay.
- Idempotent commands and receipts.
- Recovery and reconnect behavior.
- Branch, writer and reset fences.
- Existing security and resource limits.
- Supported player counts.
- Keyboard accessibility and functional fallback.

Update affected authoritative contracts, rules, scenarios and tests.

Do not silently reinterpret existing requirements that are not superseded by this specification.

Reuse existing implementations and valid verification evidence.

Use test-first development for changed gameplay behavior and confirmed regressions.

Add focused tests for new behavior, security boundaries and relevant lifecycle races.

Do not introduce unrelated performance investigations, infrastructure changes or expanded certification.

## 11. Implementation order

| ID | Increment | Dependencies |
|---|---|---|
| PT-01 | Verbal rule presets | None |
| PT-02 | Lobby lifecycle and management | PT-01 |
| PT-03 | Application navigation and lobby UI | PT-02 |
| PT-04 | Match results and return to lobby | PT-02, PT-03 |
| PT-05 | Manual penalty requests and voting | PT-01 and relevant existing procedure contracts |
| PT-06 | Simplified penalty contribution popup | PT-05 |
| PT-07 | Three-second discard delay | Existing runtime and discard contracts |

This is the approved initial dependency structure.

Confirm actual code-level dependencies and safe implementation boundaries before parallel work.

Split large increments into smaller independently verifiable subtasks when necessary.

PT-07 may be developed independently if it does not overlap with active runtime modifications.

Do not allow parallel writers to modify overlapping modules or incompatible contracts without coordination.

## 12. Collaboration and delivery

Execute one explicitly assigned, dependency-ready increment at a time.

For each increment, define:

- Objective and scope.
- Dependencies.
- Acceptance criteria.
- Required verification.
- Approval boundaries.

Use dedicated branches and pull requests.

Coordinate overlapping changes and shared documentation ownership.

Maintain implementation status in the existing planning documents. Do not duplicate requirements in external task trackers.

Never push directly to main, merge independently, automatically start another increment or deploy without approval.

## 13. Completion criteria

The iteration is complete when:

- All PT-01–PT-07 requirements are implemented and accepted.
- Applicable repository, real PostgreSQL, browser and security checks pass.
- Relevant independent reviews are complete.
- Actual failures, skips and unavailable checks are documented.
- The updated application is verified through real human multiplayer playtesting.
- No known critical security, privacy, gameplay, persistence or recovery defect remains.
- The product owner approves the iteration.

Cosmetic perfection, unrelated features and speculative architectural improvements are not completion requirements.