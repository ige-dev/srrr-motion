# Hosting the documentation

The Vercel project uses the repository root. The framework setting is **Other**. The build runs `npm run build:site` and publishes only `apps/docs/out`. The public site has no application server, image optimization function, database, server action or analytics endpoint. Images, fonts and the audio preview live on the same origin.

## Build and verify

1. Use Node 24 and run `npm ci` at the repository root.
2. Run `npm run release:check`, then `npx playwright test`. These checks exercise the package, the request-time server example and both languages.
3. Run `npm run build:site` last. Check the static output over HTTP with extensionless HTML routes. Keep the generated `.txt` files. The App Router fetches them on navigation.
4. Open the introduction, keyboard guide and Next.js example in both languages. Verify a hard refresh on a nested URL, client-side navigation, form input, search and the package download. After deploying, check the production headers and repeat the same requests to verify caching.

To return to the local SSR preview, run `npm run build` and `npm start`. The public Next.js example builds once per deployment. The local example renders for each request.

## Request and transfer limits

- Documentation links wait for a click before fetching the next page. The player loads audio only on demand.
- Documents use a short browser lifetime and a separate CDN lifetime. Hashed assets can stay in the browser for a year. The download URL stays the same across releases, so both the browser and CDN must revalidate `/srrr-motion.tgz`. The download rule overrides the site-wide CDN lifetime. See [Vercel cache headers](https://vercel.com/docs/caching/cache-control-headers).
- Check requests, transfer and cache hit rates under project usage. A cache hit can still use bandwidth. On eligible plans, [set a budget for this project](https://vercel.com/docs/spend-management) with alerts and a pause action if the site should stop at that budget. Alerts alone do not stop traffic.
- If usage spikes, inspect the paths first. Vercel offers [Attack Mode](https://vercel.com/docs/vercel-firewall/attack-mode). Limit a specific abusive route before considering a site-wide rule. Keep legitimate downloads, assistive tools and search indexes in mind.

## Browser security

The build hashes each page’s inline boot scripts into a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP). Keep the exported HTML byte-for-byte intact. New inline scripts, third-party widgets and post-build script injection will be blocked. Inline styles are required for motion transforms and user themes. The HTTP policy additionally restricts embedding, form destinations, browser permissions and the sources of network requests.

Use only sample data in the input demos. They keep drafts in the current page. The theme preference is local to the browser. No credentials are needed to build the docs. Keep account credentials in the provider's sign-in flow.
