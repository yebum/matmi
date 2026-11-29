// OCR + recognition benchmark on tests/fixtures/menus (make them with scripts/generate-menu-fixtures.ps1).
// Run: node scripts/benchmark-menus.cjs [--quick]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { PNG } = require('pngjs');
const { createWorker, PSM } = require('tesseract.js');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  module._compile(result.outputText, filename);
};
const { detectSupportedFoods, normalizeMenuText } = require('../src/features/recognition.ts');
const { supportedFoods } = require('../src/data/supportedFoods.ts');
const { preprocessForOcr, ocrUpscale } = require('../src/features/ocrPreprocess.ts');

const expected = {
  'kr-latin': ['bibimbap', 'bulgogi', 'kimchi-jjigae', 'japchae'],
  'kr-hangul': ['bibimbap', 'kimchi-jjigae', 'samgyeopsal', 'naengmyeon'],
  vn: ['banh-mi', 'bun-cha', 'goi-cuon', 'com-tam'],
  'th-latin': ['tom-yum', 'green-curry', 'som-tam', 'khao-soi'],
  'th-thai': ['tom-yum', 'pad-kra-pao', 'khao-soi', 'mango-sticky-rice'],
  id: ['nasi-goreng', 'satay', 'gado-gado', 'soto-ayam'],
  hu: ['goulash', 'chicken-paprikash', 'lecso', 'langos'],
  'photo-mixed': ['pad-thai', 'pho', 'rendang', 'martabak'],
  chalkboard: ['tteokbokki', 'dakgalbi', 'haemul-pajeon', 'mie-goreng'],
  typos: ['pad-thai', 'bibimbap', 'nasi-goreng', 'bun-bo-hue', 'langos'],
  'small-print': ['banh-xeo', 'massaman-curry', 'bakso', 'dobos-torte'],
  unsupported: [],
};

// The matcher before this change: whole-word exact aliases only.
function legacyDetect(rawText) {
  const lines = rawText.split(/\r?\n/).map(normalizeMenuText).filter(Boolean);
  return supportedFoods.filter(food => food.aliases.some(alias => {
    const candidate = normalizeMenuText(alias);
    return lines.some(line => (` ${line} `).includes(` ${candidate} `));
  }));
}

function resize(png, factor) {
  if (factor === 1) return png;
  const w = Math.round(png.width * factor), h = Math.round(png.height * factor);
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = Math.min(png.width - 1.001, x / factor), sy = Math.min(png.height - 1.001, y / factor);
    const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
    for (let c = 0; c < 4; c++) {
      const at = (xx, yy) => png.data[(yy * png.width + xx) * 4 + c];
      out.data[(y * w + x) * 4 + c] = (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
    }
  }
  return out;
}

function prepare(file, mode, upscale) {
  let png = PNG.sync.read(fs.readFileSync(file));
  if (upscale) png = resize(png, ocrUpscale(png.width, png.height));
  preprocessForOcr(png.data, png.width, png.height, mode);
  return PNG.sync.write(png);
}

// Production before this change (commit 527eea5): five dishes, whole-word exact aliases.
const previousCatalog = { tteokbokki: ['tteokbokki', 'tteok-bokki', '떡볶이'], pho: ['phở', 'pho', 'pho bo', 'phở bò', 'pho ga', 'phở gà'],
  'pad-thai': ['pad thai', 'padthai', 'ผัดไทย'], 'nasi-goreng': ['nasi goreng', 'nasigoreng'], langos: ['lángos', 'langos'] };
function previousDetect(rawText) {
  const lines = rawText.split(/\r?\n/).map(normalizeMenuText).filter(Boolean);
  return Object.entries(previousCatalog).filter(([, aliases]) => aliases.some(alias => lines.some(line => (` ${line} `).includes(` ${normalizeMenuText(alias)} `)))).map(([id]) => ({ id }));
}

const configs = [
  { label: 'before: 5-dish catalog, exact matcher', passes: ['none'], matcher: 'previous' },
  { label: '60 dishes, exact matcher', passes: ['none'], matcher: 'legacy' },
  { label: '60 dishes, typo-tolerant matcher', passes: ['none'], matcher: 'fuzzy' },
  { label: '+ contrast/invert clean-up', passes: ['contrast'], matcher: 'fuzzy' },
  { label: '+ adaptive threshold', passes: ['adaptive'], matcher: 'fuzzy' },
  { label: '+ upscale small images', passes: ['contrast'], upscale: true, matcher: 'fuzzy' },
  { label: 'two passes: contrast + adaptive (photo OCR)', passes: ['contrast', 'adaptive'], matcher: 'fuzzy' },
];

(async () => {
  const dir = path.join(__dirname, '..', 'tests', 'fixtures', 'menus');
  const names = Object.keys(expected).filter(name => fs.existsSync(path.join(dir, `${name}.png`)));
  const worker = await createWorker(['eng', 'vie', 'kor', 'tha'], 1, { cachePath: path.join(os.tmpdir(), 'matmi-ocr-benchmark') });
  const report = [];
  try {
    for (const config of process.argv.includes('--quick') ? [configs[0], configs[configs.length - 1]] : configs) {
      await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: '1' });
      let hit = 0, total = 0, falsePositives = 0, ms = 0;
      const misses = [];
      for (const name of names) {
        const start = performance.now();
        const found = [];
        for (const mode of config.passes) {
          const { data } = await worker.recognize(prepare(path.join(dir, `${name}.png`), mode, config.upscale));
          const detect = config.matcher === 'previous' ? previousDetect : config.matcher === 'legacy' ? legacyDetect : detectSupportedFoods;
          for (const food of detect(data.text)) if (!found.includes(food.id)) found.push(food.id);
        }
        ms += performance.now() - start;
        const want = expected[name];
        hit += want.filter(id => found.includes(id)).length; total += want.length;
        const extra = found.filter(id => !want.includes(id));
        falsePositives += extra.length;
        const missed = want.filter(id => !found.includes(id));
        if (missed.length || extra.length) misses.push(`${name}: missed ${missed.join(',') || '-'}${extra.length ? ` · extra ${extra.join(',')}` : ''}`);
      }
      const row = { config: config.label, recall: `${hit}/${total} (${Math.round(hit / total * 100)}%)`, falsePositives, avgMs: Math.round(ms / names.length), misses };
      report.push(row);
      console.log(JSON.stringify(row));
    }
  } finally { await worker.terminate(); }
  fs.writeFileSync(path.join(__dirname, '..', 'tests', 'ocr-benchmark.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), fixtures: names.length, report }, null, 2));
})().catch(error => { console.error(error); process.exitCode = 1; });
