import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const appRoot = process.cwd();
const parentRoot = path.resolve(appRoot, '..');
const fontsOut = path.join(appRoot, 'public', 'fonts');
const assetsOut = path.join(appRoot, 'public', 'assets');

await fs.mkdir(fontsOut, { recursive: true });
await fs.mkdir(assetsOut, { recursive: true });

await fs.copyFile(
  path.join(parentRoot, 'font momo', 'Momo_Trust_Display', 'MomoTrustDisplay-Regular.ttf'),
  path.join(fontsOut, 'MomoTrustDisplay-Regular.ttf'),
);
await fs.copyFile(
  path.join(parentRoot, 'font momo', 'Momo_Trust_Sans', 'MomoTrustSans-VariableFont_wght.ttf'),
  path.join(fontsOut, 'MomoTrustSans-VariableFont_wght.ttf'),
);

const imageTasks = [
  { src: path.join(parentRoot, 'dọc-full', 'A.png'), dest: 'mascot-a-portrait.webp', width: 900 },
  { src: path.join(parentRoot, 'dọc-full', 'B.png'), dest: 'mascot-b-portrait.webp', width: 900 },
  { src: path.join(parentRoot, 'dọc-full', 'C.png'), dest: 'mascot-c-portrait.webp', width: 900 },
  { src: path.join(parentRoot, 'dọc-full', 'D.png'), dest: 'mascot-d-portrait.webp', width: 900 },
  { src: path.join(parentRoot, 'dọc-full', 'A-n.png'), dest: 'hero-a-wide.webp', width: 1080 },
  { src: path.join(parentRoot, 'dọc-full', 'B-n.png'), dest: 'hero-b-wide.webp', width: 1080 },
  { src: path.join(parentRoot, 'dọc-full', 'C-n.png'), dest: 'hero-c-wide.webp', width: 1080 },
  { src: path.join(parentRoot, 'dọc-full', 'D-n.png'), dest: 'hero-d-wide.webp', width: 1080 },
  { src: path.join(parentRoot, 'dọc-full', 'loading.png'), dest: 'loading-calm.webp', width: 1080 },
  {
    src: 'C:\\Users\\lenovo\\.gemini\\antigravity\\brain\\d926ebe9-d691-4073-81a2-e979a25458b0\\pl_empty_empty_notebook_1795779871182.jpg',
    dest: 'empty-notebook.webp',
    width: 640,
  },
];

for (const task of imageTasks) {
  await sharp(task.src)
    .resize({ width: task.width, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(assetsOut, task.dest));
}

// Square avatar cropped cleanly around upper-center focus of B.png (avoids bottom corner)
await sharp(path.join(parentRoot, 'dọc-full', 'B.png'))
  .resize(256, 256, { fit: 'cover', position: 'north' })
  .webp({ quality: 84 })
  .toFile(path.join(assetsOut, 'avatar-profile.webp'));

await sharp(path.join(parentRoot, 'dọc-full', 'B.png'))
  .resize(192, 192, { fit: 'cover', position: 'north' })
  .png()
  .toFile(path.join(appRoot, 'public', 'icon-192.png'));

await sharp(path.join(parentRoot, 'dọc-full', 'B.png'))
  .resize(512, 512, { fit: 'cover', position: 'north' })
  .png()
  .toFile(path.join(appRoot, 'public', 'icon-512.png'));

console.log('Prepared fonts, optimized WebP assets, and PWA icons successfully.');
