import type { FoodCulture } from '../personalization';

// The short "≈ something you know" sticker shown on cards. Written for Korean diners first;
// other cultures fall back to the dish subtitle until anchors are written for them.
export const familiarAnchors: Partial<Record<FoodCulture, Record<string, string>>> = {
  Korean: {
    tteokbokki: 'The street snack you know', bibimbap: 'Your everyday bowl', bulgogi: 'Classic sweet soy beef', 'kimchi-jjigae': 'Home-style comfort stew',
    samgyeopsal: 'Table BBQ night', japchae: 'Festive glass noodles', naengmyeon: 'Summer cold noodles', samgyetang: 'Bok-nal chicken soup',
    gimbap: 'Picnic roll', 'sundubu-jjigae': 'Soft tofu stew', 'haemul-pajeon': 'Rainy-day jeon', dakgalbi: 'Chuncheon spicy chicken',
    pho: 'Lighter guksu', 'banh-mi': 'Crunchy baguette toast', 'bun-cha': 'Tteokgalbi with noodles', 'goi-cuon': 'Wolnamssam, pre-rolled',
    'cha-gio': 'Crispier gimmari', 'com-tam': 'Sweet grilled-pork rice', 'banh-xeo': 'Thin, crispy jeon', 'bun-bo-hue': 'Lemongrass yukgaejang',
    'cao-lau': 'Chewy bibim-guksu', 'bun-rieu': 'Tomato crab-tang', 'bo-luc-lac': 'Garlicky beef stir-fry', che: 'Patbingsu in a glass',
    'pad-thai': 'Sweet-tangy japchae', 'tom-yum': 'Sour, spicy haemul-tang', 'green-curry': 'Spicy coconut curry', 'som-tam': 'Fiery fresh geotjeori',
    'massaman-curry': 'Mild Korean-style curry', 'khao-man-gai': 'Baeksuk over rice', 'pad-kra-pao': 'Basil jeyuk-deopbap', 'khao-soi': 'Curry ramyeon',
    'tom-kha-gai': 'Creamy chicken soup', larb: 'Warm spicy meat salad', 'mango-sticky-rice': 'Chapssal-tteok + mango', 'pad-see-ew': 'Mild soy noodles',
    'nasi-goreng': 'Sweet-soy fried rice', rendang: 'Reduced galbi-jjim', satay: 'Skewers with peanut dip', 'gado-gado': 'Salad, peanut dressing',
    'soto-ayam': 'Turmeric dak-gomtang', bakso: 'Meatball tteokguk', 'mie-goreng': 'Sweet stir-fried ramyeon', 'nasi-uduk': 'Coconut-rice baekban',
    'ayam-penyet': 'Fried chicken, hotter sauce', rawon: 'Dark, earthy beef soup', martabak: 'Giant buttery hotteok', gudeg: 'Sweet jangjorim, jackfruit',
    langos: 'Hotteok, but savory', goulash: 'Paprika yukgaejang', porkolt: 'Paprika galbi-jjim', 'chicken-paprikash': 'Creamy dakdoritang',
    halaszle: 'Paprika maeuntang', 'toltott-kaposzta': 'Mukeunji wraps', lecso: 'Sweet pepper stew', 'hortobagyi-palacsinta': 'Meat crepes, rosé sauce',
    'rakott-krumpli': 'Creamy potato gratin', kurtoskalacs: 'Gulttukppang', 'dobos-torte': 'Crepe cake, caramel top', 'turos-csusza': 'Tangy carbonara',
  },
};

export function familiarAnchor(id: string, culture: FoodCulture, fallback: string): string {
  return familiarAnchors[culture]?.[id] ?? fallback;
}
