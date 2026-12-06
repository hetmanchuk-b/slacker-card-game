# Stage 12 network proposal — local topology evidence

**Purpose:** inform a concrete [12.1c proposal](../../stages/stage-12-network-proposal.md), not implement application networking or establish deployment readiness. Baseline `a019fe1`; Windows host Node24.22.3, Docker Desktop Engine29.6.1/Compose5.3.0. No cloudflared was installed/run, no actual app/DB or tunnel was started, and no deployment data/secrets were touched.

## Disposable HTTPS fixture

The [archived scratch driver](probe.mjs) used the already verified tools image ID `sha256:ca0d5ff651040d83e78635cceb6d3ef56183b0ac0f2ef87c1b557a1cf9a7fa53` solely as a Node runtime, with entrypoint overridden to an inert HTTPS fixture. This local image ID is not a portable install/reproduction command. The fixture mounted repository test-only TLS material read-only, ran non-root/read-only/cap-drop, and exposed no application handlers. It compared container127 and0.0.0.0 listeners on8443/8444 using random host ports explicitly bound127. Client requests verified the test CA and expected hostname; the fixture only returned its observed peer/header.

An initial scratch syntax error occurred before any Docker resources were created. The corrected internal-only bridge attempt then failed an expected-port assertion because `NetworkSettings.Ports` had empty arrays despite configured `HostConfig.PortBindings`. A diagnostic attempt confirmed those values, then removed its owned fixture/network; it is **not a passing reachability test**. [Diagnostic log](internal-only.log). This matches an [upstream Moby discussion](https://github.com/moby/moby/discussions/53256), but the local observation is the evidence for this machine; do not generalize to every Docker release/backend.

Switching only the scratch network to an ordinary bridge produced the [successful log](bridge-probe.log), exit0:

- Container-loopback listener was unreachable through its host-loopback publication.
- Container0.0.0.0 listener was reachable over certificate-verified HTTPS via host127 publication. Wrong certificate name and untrusted CA were rejected.
- A direct host request supplied `CF-Connecting-IP` and arrived with peer172.20.0.1; an adjacent owned container arrived as172.20.0.3. These addresses are diagnostic, not a trusted-peer configuration.
- The ordinary bridge was inspected as noninternal, and effective host ports were inspected as127-only. Neither the test nor header echo implements IP trust or authentication.
- Owned server/network were removed. Separate label-filtered Docker inventory afterward returned no `penky.probe=stage-12-1c` containers/networks. No other resources were removed and no global prune ran.

This tests a local HTTPS/network property, not real cloudflared header overwrite, IP normalization/rate buckets, actual application composition, PostgreSQL recovery, authenticated transport, physical LAN denial or public connectivity. Those are explicit future gates in the proposal.

## Research and independent review

Current official [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/) and [Compose networking](https://docs.docker.com/compose/how-tos/networking/) inform explicit loopback mapping/private storage. Cloudflare [origin TLS settings](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/origin-parameters/), [request headers](https://developers.cloudflare.com/fundamentals/reference/http-headers/) and [Quick Tunnel limitations](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) were checked on2026-12-06. No launch command or new access-control product feature was adopted.

Independent read-only source/topology review supports the two-network variant if app outbound allowance is explicit, storage remains internal, edge membership is controlled and only the exact future connector peer can gain forwarded-IP authority. It identified all existing IP bucket call sites, storage-interface exposure of a0.0.0.0 listener, health/navigation Origin distinctions, default compatibility and the need for separate trust approval. Final document review found no blocking issues; its one outdated Stage12 stop paragraph was corrected. The reviewer ran no Docker tests and changed no files. Seven changed Markdown files passed control-character checks and140 local file-target checks (anchors not generally validated); archived driver syntax, targeted Prettier and git whitespace checks passed. Full repository/application/DB suites were not rerun for proposal-only documentation.

The prior merged12.1b CI has a recorded failed rollback-notice assertion alongside a separate same-head push run progressing farther; the proposal retains both rather than claiming all CI passed. Documentation-only work does not diagnose/fix that test or repeat the full accepted launcher/storage suites. No production source/dependency/Compose configuration is changed by this proposal.
