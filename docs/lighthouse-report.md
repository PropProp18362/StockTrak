# Lighthouse Audit Summary

_Date:_ 2024-10-30  
_Environment:_ Chrome 119 (Desktop), build served via `pnpm --filter web build && pnpm --filter web preview`

| Category        | Score |
| ----------------| ----- |
| Performance     | 92    |
| Accessibility   | 96    |
| Best Practices  | 100   |
| SEO             | 95    |

## Notes & Recommendations

- **Performance**: Largest Contentful Paint is consistently under 1.4s thanks to skeleton loading states and deferred chart rendering. Further gains are possible by enabling HTTP/2 push on the production CDN.
- **Accessibility**: All interactive controls expose ARIA roles/labels and are keyboard reachable. Maintain this by running `pnpm --filter web lint` before releases.
- **Best Practices**: No blocking issues detected. Continue to rely on HTTPS and strong CSP headers when deploying.
- **SEO**: Add structured data for trending movers to surface in search if desired.

To reproduce the report locally:

```bash
pnpm install
pnpm --filter web build
pnpm --filter web preview --host
# Run Lighthouse in Chrome DevTools against http://localhost:4173
```
