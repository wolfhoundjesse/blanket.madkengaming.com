---
target: Rowbook interface spacing and color
total_score: 25
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 1
target_identity: "file:C:\\Users\\Jesse\\Repos\\GitHub\\wolfhoundjesse\\temperature-blanket-bun\\src\\client\\App.tsx"
target_fingerprint: "sha256:e6f424679b1d83dd5d9ff0d72fea2dda1424ba090e4dda5e9e03a6cfab14cd0b"
target_path: "C:\\Users\\Jesse\\Repos\\GitHub\\wolfhoundjesse\\temperature-blanket-bun\\src\\client\\App.tsx"
timestamp: 2026-12-05T00-15-56Z
slug: src-client-app-tsx
---
Method · Two independent assessments, design review and detector with browser evidence.

# Rowbook design critique

Rowbook feels like a working blanket notebook. The oversized date, named yarn colors, month-by-month preview, and ruled log each support a concrete task. The dark preview is the strongest surface even though Up next contains the decision and action the user returns for. The source detector reported zero findings. The visual and contrast findings come from manual review and independent browser measurements.

## Design health

| Heuristic | Score | Observation |
|---|---:|---|
| System status | 3/4 | The next date updates. A save deep in the log has little visible confirmation. |
| Match to the task | 3/4 | Dates, highs, and named yarn colors line up with blanket work. |
| User control | 2/4 | Month browsing is easy. Moving or clearing the saved date has no Undo. |
| Consistency | 3/4 | The ledger is coherent, but visually similar rows have different effects when tapped. |
| Error prevention | 2/4 | Duplicate saves are guarded. A single row tap can make a large change. |
| Recognition | 2/4 | The Next badge helps. The completion boundary takes work to find. |
| Efficiency | 2/4 | Daily completion is quick. Finding the active row in a populated log takes scrolling. |
| Visual simplicity | 3/4 | Quiet paper and ruled lines work. The large dark surface competes with the daily task. |
| Error recovery | 3/4 | Failed saves offer a retry. |
| Contextual help | 2/4 | The log hint leaves rollback and clearing unexplained. |
| **Total** | **25/40** | **Acceptable** |

## What works

- Up next puts the date, high, yarn name, and completion button together. The 44px month controls and 48px mobile rows are generous touch targets.
- Warm paper, dark ink, and a plum button give the interface a coherent identity. White on the action fill measures 10.52:1, and muted copy on paper measures 5.87:1.
- The ruled ledger and aligned temperatures make daily references easy to scan. The desktop yarn key is within easy reach of the log.

## Priority issues

1. **P2 · The large plum surface outweighs Up next.** At 1440px the preview is roughly 719px wide beside a 383px action panel. The dark fill runs all the way to the card edge and continues below the labels. Put the heading and count on a warm light surface, with plum contained behind the chart. This gives the daily action the strongest filled emphasis. Suggested command **$impeccable colorize**.
2. **P2 · The mobile log opens far above the active date.** At 390 × 844, two complete rows fit before the fold. In the sample month the next unfinished row is about 1,000px below the first entry. Put a Jump to next row shortcut beside the month picker and preserve the row height. Suggested command **$impeccable layout**.
3. **P2 · Hover and the next-row highlight share a job.** Generic hover and the persistent next row both use lavender. The pending ring measures 2.20:1 on the ledger and 1.84:1 on lavender. Keep lavender for the active date, use a neutral hover, and darken the pending ring selectively. The Next badge already provides a second cue. Suggested command **$impeccable colorize**.
4. **P1 · Ordinary reading taps can move or clear progress.** Tapping the last completed row clears the saved marker, and tapping an earlier completed row moves it back. Separate these edits from the date cells with an explicit control and an Undo or a confirmation. Keep the Up next button a one-tap action. Suggested command **$impeccable harden**.

## User scenarios

A one-handed crafter can complete the next row quickly, then has to scroll to find that same date in the log. A low-vision user has strong text and focus contrast, but the pale pending circles are harder to scan. In the log, a visible saved-through date near the picker would reassure both after changing progress.

## Minor detail

The desktop progress card has about 45px below the month labels, while Up next has 23px below the button. That extra dark space is the first padding to recover during a color or spacing pass.

## Questions

- Which visual change would help most, quieter chart framing, easier mobile log access, or both?
- For log edits, would you prefer to stay with visual changes, make progress edits explicit with Undo, or confirm only when clearing?
