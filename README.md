# Functions

[View the landing page](https://naninetha05.github.io/functions/)

Built with React 18, TypeScript, Tailwind CSS 3, Lucide React and Vite.
The background streams from CloudFront and switches to the smaller local copy if loading stalls. The player controls the fades and
restart in JavaScript, with a play button if autoplay is blocked.

Login opens a design preview. The fields are disabled and the page has no
authentication service or credential storage.

## Development

Run `npm ci` and `npm run dev`, then open the local URL printed by Vite.

## Publishing

`npm run build` checks types and generates the GitHub Pages site in `docs/`.
Commit the source and regenerated `docs/` together. Pages serves the
`/docs` directory on `main` at the `/functions/` base path.

