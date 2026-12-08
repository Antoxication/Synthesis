import { execFile } from 'node:child_process';
import { watch } from 'node:fs';
import { mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const directory = fileURLToPath(new URL('.', import.meta.url));
const source = new URL('Synthesis.html', import.meta.url);
const stylesheet = new URL('Synthesis.css', import.meta.url);
const logoName = 'Logo_IUT-Web-Hoiz-Couleurs.jpg';
const logo = new URL(logoName, import.meta.url);
const output = join(directory, 'Synthesis.pdf');
const browser = process.env.CHROMIUM_PATH || 'chromium';
const exportTimeout = 120_000;
const verbose = process.env.CHROMIUM_DEBUG === '1';
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

async function exportPdf() {
  const staging = await mkdtemp(join(directory, '.synthesis-export-'));
  const temporary = join(staging, 'Synthesis.pdf');
  const printSource = join(staging, 'Synthesis.html');
  try {
    const [html, css, jpeg] = await Promise.all([
      readFile(source, 'utf8'),
      readFile(stylesheet, 'utf8'),
      readFile(logo),
    ]);
    const generationDate = dateFormat.format(new Date());
    const printStyles = css
      .replace(`url("${logoName}")`, `url("data:image/jpeg;base64,${jpeg.toString('base64')}")`)
      .replace('var(--generation-date, "")', JSON.stringify(generationDate));
    await writeFile(join(staging, 'Synthesis.css'), printStyles);
    await writeFile(printSource, html);
    const chromium = run(browser, [
      '--headless',
      '--disable-background-networking',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      ...(verbose ? ['--enable-logging=stderr', '--v=1'] : []),
      '--no-pdf-header-footer',
      `--user-data-dir=${join(staging, 'profile')}`,
      `--print-to-pdf=${temporary}`,
      pathToFileURL(printSource).href,
    ], { timeout: exportTimeout, killSignal: 'SIGKILL' });
    if (verbose) chromium.child.stderr.pipe(process.stderr);
    await chromium;
    await rename(temporary, output);
    console.log(`PDF généré : ${output}`);
  } catch (error) {
    if (error.killed) {
      const diagnostics = verbose ? '' : error.stderr?.trim();
      throw new Error([
        `Chromium n’a pas terminé l’export dans les ${exportTimeout / 1000} secondes imparties.`,
        diagnostics,
      ].filter(Boolean).join('\n'));
    }
    throw error;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv.includes('--watch')) {
  let timer;
  let pending = exportPdf().catch(console.error);

  watch(directory, (_, filename) => {
    if (!['Synthesis.html', 'Synthesis.css', logoName].includes(filename)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      pending = pending.then(exportPdf).catch(console.error);
    }, 200);
  });
} else {
  await exportPdf();
}
