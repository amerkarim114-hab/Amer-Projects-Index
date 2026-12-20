# TicketBridge

Ticket routing, SLA and load balancing, by **Eng Amer Karim**.

Define routing rules per label, paste the tickets with their age, and the page routes each one to a channel with a priority and a response window, orders the queue with breached tickets first, reports how many are late or close to the deadline, and picks the least loaded person for the next ticket.

## What it computes

- **Routing**: first matching label rule wins; unmatched tickets go to the fallback channel at priority 5 with a 1440-minute window.
- **Score**: `(6 - priority) x 100 + ageMinutes / 10`, so old tickets rise.
- **SLA**: remaining minutes, percent used, breached below zero, at risk at 80%.
- **Assignment**: fewest open tickets, ties broken by name so the answer is stable.
- **Summary**: counts per channel, per priority, breached, at risk, healthy.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Rules, tickets, ordered queue, channel distribution |
| `docs.html` | Every formula |
| `assets/bridge.js` | The maths (runs in Node too) |
| `test.mjs` | `node test.mjs` |

## Tests

```bash
node test.mjs
```

Covers rule parsing, first-match routing, case-insensitive labels, the fallback at 1440 minutes, scoring (priority 1 aged 60 = 506, priority 0 = 600), an SLA at 15 minutes left and 75%, at risk at 83%, breached at minus one, least-loaded assignment with a name tie-break, the summary counts, and a queue that puts the breached ticket first.

## Live

- GitHub Pages: https://amerkarim114-hab.github.io/TicketBridge/
- Vercel: pending the daily deployment limit reset

## Idea

Derived from the Discord-to-GitHub ticket relay idea; the code, UI and maths were written from scratch.
