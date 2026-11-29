// Pull multilingual dish names from Wikidata (CC0) and write src/data/catalog/aliases.generated.ts.
// Run: node scripts/build-aliases.cjs   (network required; output is committed)
const fs = require('node:fs');
const path = require('node:path');

// Dish id -> English Wikipedia title, resolved to a Wikidata item through its sitelink.
const titles = {
  tteokbokki: 'Tteokbokki', bibimbap: 'Bibimbap', bulgogi: 'Bulgogi', 'kimchi-jjigae': 'Kimchi-jjigae', samgyeopsal: 'Samgyeopsal',
  japchae: 'Japchae', naengmyeon: 'Naengmyeon', samgyetang: 'Samgye-tang', gimbap: 'Gimbap', 'sundubu-jjigae': 'Sundubu-jjigae',
  'haemul-pajeon': 'Pajeon', dakgalbi: 'Dak-galbi',
  pho: 'Pho', 'banh-mi': 'Bánh mì', 'bun-cha': 'Bun cha', 'goi-cuon': 'Gỏi cuốn', 'cha-gio': 'Chả giò', 'com-tam': 'Cơm tấm',
  'banh-xeo': 'Bánh xèo', 'bun-bo-hue': 'Bún bò Huế', 'cao-lau': 'Cao lầu', 'bun-rieu': 'Bún riêu', 'bo-luc-lac': 'Shaking beef', che: 'Chè',
  'pad-thai': 'Pad thai', 'tom-yum': 'Tom yum', 'green-curry': 'Green curry', 'som-tam': 'Green papaya salad', 'massaman-curry': 'Massaman curry',
  'pad-kra-pao': 'Phat kaphrao', 'khao-soi': 'Khao soi', 'tom-kha-gai': 'Tom kha kai', larb: 'Larb', 'mango-sticky-rice': 'Mango sticky rice',
  'pad-see-ew': 'Pad see ew',
  'nasi-goreng': 'Nasi goreng', rendang: 'Rendang', satay: 'Satay', 'gado-gado': 'Gado-gado', 'soto-ayam': 'Soto ayam', bakso: 'Bakso',
  'mie-goreng': 'Mie goreng', 'nasi-uduk': 'Nasi uduk', 'ayam-penyet': 'Ayam penyet', rawon: 'Rawon', martabak: 'Murtabak', gudeg: 'Gudeg',
  langos: 'Lángos', goulash: 'Goulash', porkolt: 'Pörkölt', 'chicken-paprikash': 'Chicken paprikash', halaszle: "Fisherman's soup", lecso: 'Lecsó',
  'hortobagyi-palacsinta': 'Hortobágyi palacsinta', 'rakott-krumpli': 'Rakott krumpli', kurtoskalacs: 'Kürtőskalács', 'dobos-torte': 'Dobos torte',
  'turos-csusza': 'Túrós csusza',
};
// Languages whose scripts the OCR can read (Latin, Hangul, Thai).
const languages = ['en', 'ko', 'vi', 'th', 'id', 'ms', 'hu', 'de', 'fr', 'es', 'it', 'nl', 'pl'];
// Generic words that would cause false matches on a menu.
const stoplist = new Set(['soup', 'curry', 'salad', 'stew', 'rice', 'noodles', 'pancake', 'dessert', 'cake', 'sandwich', 'spring roll', 'spring rolls', 'fried rice', 'chicken rice', 'cabbage roll', 'cabbage rolls', 'meatball', 'meatballs', 'fish soup', 'pork belly', 'grilled pork', 'fried noodles', 'nasi lemak', 'roti', 'lap', 'laap', 'sate']);
const headers = { 'User-Agent': 'matmi-alias-builder/1.0 (menu recognizer; https://github.com/yebum/matmi)' };

// Names reviewed by hand that are generic or belong to a different dish.
const exclude = {
  tteokbokki: ['rice pasta', 'simmered rice cake'], bibimbap: ['com tron', '교반'], gimbap: ['seaweed roll'],
  'haemul-pajeon': ['scallion pancake', 'spring onion pancake'], dakgalbi: ['spicy stir fried chicken'],
  pho: ['ก๋วยเตี๋ยวเวียดนาม'], 'goi-cuon': ['bebalut hiris'], 'bun-bo-hue': ['bo bun'],
  satay: ['sauce satay', 'thit nuong xien que', 'thit nuong xau', 'sa te'], 'gado-gado': ['pecel'],
  bakso: ['bakwan', 'chiftele', 'ลูกชิ้น'], 'mie-goreng': ['mi chien', 'my chien'], martabak: ['saudi authintic pie'],
  langos: ['frybread', 'lalanga'], goulash: ['paprikas', 'perkolt', 'porkolt', 'szegediner'], porkolt: ['papricas'],
  halaszle: ['halleves'],
};
const fold = value => value.toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const readable = value => /^[\p{Script=Latin}\p{Script=Hangul}\p{Script=Thai}\d\s'’.,()&-]+$/u.test(value);

async function getJson(url) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(url, { headers });
    if (response.ok) return response.json();
    await new Promise(resolve => setTimeout(resolve, 3000 * (attempt + 1)));
  }
  throw new Error(`Wikidata request failed: ${url}`);
}

async function main() {
  const ids = Object.keys(titles);
  const out = {};
  for (let i = 0; i < ids.length; i += 40) {
    const batch = ids.slice(i, i + 40);
    const params = new URLSearchParams({ action: 'wbgetentities', sites: 'enwiki', titles: batch.map(id => titles[id]).join('|'),
      props: 'labels|aliases|sitelinks', languages: languages.join('|'), format: 'json' });
    const data = await getJson(`https://www.wikidata.org/w/api.php?${params}`);
    if (!data.entities) throw new Error(JSON.stringify(data.error ?? data));
    for (const entity of Object.values(data.entities)) {
      if (!entity.sitelinks?.enwiki) continue;
      const title = entity.sitelinks.enwiki.title;
      const id = batch.find(key => titles[key].toLowerCase() === title.toLowerCase() || fold(titles[key]) === fold(title));
      if (!id) continue;
      const names = new Set();
      for (const lang of languages) {
        const values = [entity.labels?.[lang]?.value, ...(entity.aliases?.[lang] ?? []).map(alias => alias.value)];
        for (const value of values) {
          if (!value || !readable(value)) continue;
          const cleaned = value.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
          const folded = fold(cleaned);
          if (folded.replace(/ /g, '').length < 4 || stoplist.has(folded) || (exclude[id] ?? []).includes(folded) || cleaned.length > 40) continue;
          names.add(cleaned);
        }
      }
      out[id] = { qid: entity.id, names: [...names].sort() };
    }
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  const missing = ids.filter(id => !out[id]);
  const body = `// Generated by scripts/build-aliases.cjs from Wikidata (CC0). Do not edit by hand.\n` +
    `export const wikidataAliases: Record<string, { qid: string; names: string[] }> = ${JSON.stringify(out, null, 2)};\n`;
  fs.writeFileSync(path.join(__dirname, '../src/data/catalog/aliases.generated.ts'), body);
  console.log(`Wrote ${Object.keys(out).length} dishes, ${Object.values(out).reduce((n, item) => n + item.names.length, 0)} names. Missing: ${missing.join(', ') || 'none'}`);
}
main().catch(error => { console.error(error); process.exit(1); });
