# Mohamed Kabdi — Portfolio (GitHub Pages)

A custom responsive React portfolio with project previews and direct contact/social links.

## Run locally

```bash
npm install
npm start
```

The app opens at `http://localhost:3000`.

## Publish on GitHub Pages

This package is preconfigured for the GitHub user-site repository `kabdimohamed0-ui.github.io`.

1. On GitHub, create a **public** repository named exactly `kabdimohamed0-ui.github.io` under the account `kabdimohamed0-ui`.
2. Do not add a README, `.gitignore`, or license during repository creation (the project already has its own files).
3. Extract this ZIP and open the `mohamed-kabdi-portfolio-github-pages` folder in VS Code.
4. Open a terminal in that folder and run these commands one at a time:

```bash
git init
git add .
git commit -m "Add my portfolio"
git branch -M main
git remote add origin https://github.com/kabdimohamed0-ui/kabdimohamed0-ui.github.io.git
git push -u origin main
```

5. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the source.
6. Open the **Actions** tab and check that “Deploy portfolio to GitHub Pages” finishes successfully.
7. In **Settings → Pages**, make sure **Enforce HTTPS** is enabled when it becomes available.

Your expected site address is `https://kabdimohamed0-ui.github.io/`.

## Update your profile

Edit `src/data.js` to change your bio, email, GitHub, LinkedIn, skills, or projects. Push the changes to `main` to publish an update.

## Security and post-quantum note

This is a static frontend: it has no login, database, payment processing, or private API. The browser-side Content Security Policy in `public/index.html` adds a useful restriction, but it is not equivalent to server-set HTTP security headers. GitHub Pages does not apply the Netlify/Cloudflare `_headers` convention, so this GitHub-specific package does not include that file.

GitHub Pages provides HTTPS and an **Enforce HTTPS** setting. TLS and any post-quantum key exchange are controlled by GitHub's hosting edge, not by React or this repository. Do not describe this deployment as post-quantum protected unless GitHub documents and you verify PQC support for the Pages hostname. Never put passwords, API keys, private keys, tokens, or other secrets in this repository or frontend code. GitHub Pages websites are publicly available on the internet.

See [SECURITY.md](./SECURITY.md) for more detail.
