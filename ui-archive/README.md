# philphd.org UI (recovered)

philphd.org was an alternative to rankings for choosing a PhD program. Instead of ordering programs by prestige, it started from the applicant's own constraints and showed each program's odds:

- Constraints with defaults already set: median time to degree ("No more than 5 years median"), health insurance ("is provided / is not provided / health schmealth"), prestige as one optional filter ("who cares / top 5 ... top 50"), and field.
- One button to accept the defaults: "These defaults are okay by me. Find me some phd programs!"
- Results led with "Your odds of having a phd within 6 years (or 8 in humanities)".
- A framing switch: "Glass half full" (odds of finishing) or "Glass half empty" (odds of not finishing; the button became "Eliminate me some phd programs!").
- A planned "Perspective" switch, left commented out: "Prospective's / Faculty's / The view from nowhere".

It ran on this repo's API (National Research Council 2006 data, revised 2011).

## Source of these files

The original UI source was not kept in a repository. These files were recovered from the Internet Archive on 2026-12-08:

| File | Archived from | Snapshot |
| --- | --- | --- |
| `philphd.org-frame.html` | `http://philphd.org/` (a frame around the server below) | 2021-12-21 |
| `index.html` | `http://104.236.148.49/lighthouse/` | 2022-05-12 |
| `lighthouse.js` | `http://104.236.148.49/lighthouse/lighthouse.js` | 2017-07-26 |

Not included: the Kickstrap/Bootstrap framework files and the logo image (third-party framework code and a binary). The page will not render with its original styling without them.
