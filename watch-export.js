import { execFile } from 'node:child_process';
import { watch } from 'node:fs';
import { mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const directory = fileURLToPath(new URL('.', import.meta.url));
const source = new URL('Synthesis.html', import.meta.url);
const output = join(directory, 'Synthesis.pdf');
const browser = process.env.CHROMIUM_PATH || 'chromium';

async function exportPdf() {
  const staging = await mkdtemp(join(directory, '.synthesis-export-'));
  const temporary = join(staging, 'Synthesis.pdf');
  try {
    await run(browser, [
      '--headless',
      '--disable-dev-shm-usage',
      '--no-pdf-header-footer',
      `--user-data-dir=${join(staging, 'profile')}`,
      `--print-to-pdf=${temporary}`,
      source.href,
    ]);
    await rename(temporary, output);
    console.log(`PDF généré : ${output}`);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv.includes('--watch')) {
  let timer;
  let pending = exportPdf().catch(console.error);

  watch(directory, (_, filename) => {
    if (!['Synthesis.html', 'Synthesis.css', 'Logo_IUT-Web-Hoiz-Couleurs.jpg'].includes(filename)) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      pending = pending.then(exportPdf).catch(console.error);
    }, 200);
  });
} else {
  await exportPdf();
}
