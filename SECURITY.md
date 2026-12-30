# Security notes

## Scope

This portfolio is a public, static React website. It has no user accounts, authentication, database, payment processing, or private backend API. Its client-side code and every value shipped to the browser are public by design.

## Browser policy

`public/index.html` includes a Content Security Policy delivered through a meta element, plus a referrer policy. A meta-delivered CSP is useful defense-in-depth but is not equivalent to HTTP response headers; some directives (for example, `frame-ancestors`) cannot be enforced from a meta policy. GitHub Pages does not consume the `_headers` file convention used by some other static hosts.

## HTTPS and post-quantum cryptography

GitHub Pages supports HTTPS and provides an **Enforce HTTPS** option in repository Settings → Pages. Enable it after the site is published.

Post-quantum TLS key exchange is negotiated between the visitor's browser and the hosting provider's TLS edge. React code, JavaScript libraries, a `security.txt` file, or repository settings cannot force a particular TLS key exchange. GitHub's Pages documentation describes HTTPS enforcement but does not provide a user setting in Pages to enable a post-quantum algorithm. Therefore this project does **not** claim post-quantum protection on GitHub Pages. Revisit the hosting provider's official documentation before making any PQC claim.

## Safe maintenance

- Never commit passwords, API keys, access tokens, private keys, or private customer data.
- Keep dependencies updated and review `npm audit` results before releases.
- Review GitHub Actions workflow changes before merging or publishing.
- Keep the repository limited to files intended to be public.

## Report a vulnerability

Contact: `kabdimohamed0@gmail.com`
