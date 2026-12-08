# SwiftParcel – Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks – Open-Book Practical Examination (Set A)

Stack: React (Vite) + Express.js + MongoDB (Mongoose) · jsonwebtoken · bcrypt · node-cache · Node.js events

```
/frontend   React (Vite) client
/backend    Express REST API
```

_Run instructions, MongoDB setup and analysis sections will be added as the tasks are completed._

## Task 2 – Bundle size before / after lazy loading

`npm run build` output (Vite 8), main JS bundle:

| Build | Main JS bundle | gzip | Separate AgentPanel chunk |
|---|---|---|---|
| Before lazy loading (AgentPanel imported normally) | `index-Dvc-L5cE.js` 269.21 kB | 85.08 kB | – |
| After `React.lazy` + `Suspense` | `index-DtKDa0_B.js` 270.85 kB | 85.75 kB | `AgentPanel-DwAc9CJU.js` 0.40 kB |

AgentPanel is now emitted as its own chunk and is only downloaded when `/agent` is opened (verified in DevTools Network tab with Slow 3G).
The main bundle did not shrink here because AgentPanel itself is very small (0.40 kB), while Vite adds a small dynamic-import/preload helper to the main bundle; the benefit grows as the agent tools grow, since none of that code is shipped to customers.
