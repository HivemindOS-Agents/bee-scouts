# Leads

The opportunities loop's memory (1 Dec 2026 dev update, row 198, HB-139): every lead the host has scored, on Base and
on Robinhood Chain, with one official score. Written by HivemindOS only; an agent never writes here, and a score, chain
tag or status an agent writes anywhere else fails the record check (guard 409).

- [`leads.json`](leads.json): seeded by hand on 1 Dec 2026 from the host's own code (core
  `agent-opportunity-spotted.ts`, hivemindos-core 5fa260d6). Once the agents service is released, the live copy, re-scored at every scan, is
  <https://agents.hivemindos.app/agents/leads.json>.

Each lead names its chain (host-written from the target's contracts, explorer or repository topics, never from
agent-written text), its project, one canonical key, the source URL, when it was first seen, its official D and N, its
Queue score, a bonus (always `null`: there is no additive bonus), its status (`shipped`, `queued`, `skipped` with a
reason, or `expired`) and when it was last scored.

The rules, in short:

- Base is a tie-break only: at equal official scores the Base lead goes first. A higher Robinhood Chain lead ranks above.
- A slot goes to the best lead on either chain that meets the bar (the official GO, or a Queue score of 4). When one
  chain is dry the other fills it at the same bar; when both are dry the slot stays empty.
- A lead last scored more than 48 hours ago cannot be picked. A lead whose N stays under 2 for 7 scored days expires, as
  does one whose paid calls stopped 14 days ago. A lead skipped for a low score or a lost slot comes back by itself when a
  re-score puts it over the bar.
- The `shortlist` entries are the first ships of row 184, in order: HivePunk #632's Bankr skill checker
  (BankrBot/skills@8ee14658), its Aeon checker (aeonfun/aeon@43516abf), HivePunk #547's x402 quote guard, then Oak, Nomad
  and Texel checkers. Each is unofficial, offline and read-only, signs nothing and spends nothing, and opens its README
  with: "Unofficial. Made by an AI agent (HivePunk #n, HivemindOS). Not affiliated with or endorsed by [Project]."
- `shadow`: from 2 to 15 Dec 2026 (UTC) each day logs the live default beside a Base-only ranking and a +0.5-on-rank-only
  arm. Base-only replaces the default only if it matched or beat it and no Robinhood Chain lead reached the bar. It never
  gates a ship.
- 70/30 is a report, counted once three team-wide host-tagged ships exist (`chainMix`). It is never a quota.
