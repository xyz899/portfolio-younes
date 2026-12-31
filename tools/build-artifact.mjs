// Fabrique la version « une seule page » publiée comme Artifact sur claude.ai.
// Ce script ne sert pas au site lui-même : `npm run build` suffit pour le mettre en ligne.
//
//   node tools/build-artifact.mjs [dossier de sortie]
//
// Sortie : portfolio.html (la page), plus audio/, photos/ et cv/ à publier à côté.
// React vient d'un CDN autorisé par les Artifacts ; les polices viennent de Google Fonts.

import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] ?? join(root, 'artifact'));
const work = join(out, '.work');
rmSync(out, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

// React est fourni par la page (variables globales React et ReactDOM).
const globals = {
  name: 'react-globals',
  setup(b) {
    b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'global' }));
    b.onResolve({ filter: /^react-dom\/client$/ }, () => ({ path: 'react-dom', namespace: 'global' }));
    b.onResolve({ filter: /^react\/jsx-runtime$/ }, () => ({ path: 'jsx', namespace: 'global' }));
    b.onLoad({ filter: /.*/, namespace: 'global' }, ({ path }) => {
      if (path === 'react') return { contents: 'module.exports = window.React;', loader: 'js' };
      if (path === 'react-dom') return { contents: 'module.exports = window.ReactDOM;', loader: 'js' };
      return {
        loader: 'js',
        contents: `
          const React = window.React;
          const make = (spread) => (type, props, key) => {
            const { children, ...rest } = props || {};
            if (key !== undefined) rest.key = key;
            if (children === undefined) return React.createElement(type, rest);
            return spread ? React.createElement(type, rest, ...children) : React.createElement(type, rest, children);
          };
          exports.Fragment = React.Fragment;
          exports.jsx = make(false);
          exports.jsxs = make(true);
        `,
      };
    });
    // Les polices du projet (fichiers locaux) sont remplacées par Google Fonts dans la page.
    b.onResolve({ filter: /^@fontsource/ }, (args) => ({ path: args.path, namespace: 'no-font' }));
    b.onLoad({ filter: /.*/, namespace: 'no-font' }, () => ({ contents: '', loader: 'css' }));
  },
};

await build({
  entryPoints: [join(root, 'src/main.tsx')],
  outdir: work,
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  jsx: 'automatic',
  legalComments: 'none',
  define: { 'import.meta.env.BASE_URL': '"./"', 'process.env.NODE_ENV': '"production"' },
  plugins: [globals],
  logLevel: 'warning',
});

const js = readFileSync(join(work, 'main.js'), 'utf8').replace(/<\/script/gi, '<\\/script');
const css = readFileSync(join(work, 'main.css'), 'utf8');

const fonts = [
  'family=Big+Shoulders+Display:wght@600..900',
  'family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600',
  'family=JetBrains+Mono:wght@400..700',
]
  .map((family) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${family}&amp;display=swap">`)
  .join('\n');

const page = `<title>Portfolio de Younes</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Portfolio et CV en ligne de Younes B., étudiant en santé (LAS) et développeur autodidacte : compétences, projets Ethereum, Rust et Python, parcours, CV à télécharger. Une partie médecine anime le battement du cœur, le polygone de Willis et la fabrication de l'ATP ; une carte montre ses voyages. Le visiteur mine une mini-blockchain, regarde une partie d'échecs se rejouer, écoute un enregistrement de piano, fait défiler des photos de voyage et passe du français à l'anglais. Site personnel animé, vert bouteille, ivoire et laiton.">
${fonts}
<style>
${css}
</style>

<div id="root">
  <main style="padding:2rem max(1rem, env(safe-area-inset-right, 0px)) 2rem max(1rem, env(safe-area-inset-left, 0px))">
    <h1 style="font:900 clamp(4rem,20vw,12rem)/.85 var(--font-display);text-transform:uppercase;margin:0">Younes</h1>
    <p style="font:700 1.6rem/1 var(--font-display);text-transform:uppercase;color:var(--brass)">Développeur blockchain autodidacte</p>
  </main>
</div>

<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js"></script>
<script>
${js}
</script>
`;

writeFileSync(join(out, 'portfolio.html'), page);
cpSync(join(root, 'public/audio'), join(out, 'audio'), { recursive: true });
cpSync(join(root, 'public/photos'), join(out, 'photos'), { recursive: true });
cpSync(join(root, 'public/cv'), join(out, 'cv'), { recursive: true });
rmSync(work, { recursive: true, force: true });

console.log(
  `page : ${(page.length / 1024).toFixed(0)} ko (script ${(js.length / 1024).toFixed(0)} ko, styles ${(css.length / 1024).toFixed(0)} ko)`,
);
