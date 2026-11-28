import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pngToIco from 'png-to-ico';
import puppeteer from 'puppeteer';

const root = dirname(fileURLToPath(import.meta.url));
const browser = await puppeteer.launch({ headless: 'new' });

try {
  const page = await browser.newPage();

  async function render(svg, size) {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(`<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
    return Buffer.from(await page.screenshot({ type: 'png', omitBackground: true }));
  }

  const appSvg = await readFile(join(root, 'public', 'favicon.svg'), 'utf8');
  const documentSvg = await readFile(join(root, 'img', 'document.svg'), 'utf8');
  const appImages = [];
  const documentImages = [];
  for (const size of [16, 32, 48, 256]) {
    appImages.push(await render(appSvg, size));
    documentImages.push(await render(documentSvg, size));
  }

  await writeFile(join(root, 'img', 'icon.ico'), await pngToIco(appImages));
  await writeFile(join(root, 'img', 'icon.png'), await render(appSvg, 1024));
  await writeFile(join(root, 'public', 'favicon.png'), await render(appSvg, 64));
  await writeFile(join(root, 'img', 'document.ico'), await pngToIco(documentImages));

  const chunks = [];
  for (const [type, size] of [['icp4', 16], ['icp5', 32], ['icp6', 64], ['ic07', 128], ['ic08', 256], ['ic09', 512], ['ic10', 1024]]) {
    const png = await render(documentSvg, size);
    const header = Buffer.alloc(8);
    header.write(type, 0, 'ascii');
    header.writeUInt32BE(png.length + 8, 4);
    chunks.push(header, png);
  }
  const data = Buffer.concat(chunks);
  const header = Buffer.alloc(8);
  header.write('icns', 0, 'ascii');
  header.writeUInt32BE(data.length + 8, 4);
  await writeFile(join(root, 'img', 'document.icns'), Buffer.concat([header, data]));
  console.log('Iconos de aplicación y documentos generados');
} finally {
  await browser.close();
}
