import type { Product } from "./types";

export const MSGS: [string, string][] = [
  ["cash", "Paguani në dorëzim, cash ose me kartë"],
  ["truck", "Dërgesë po atë ditë në Tiranë për porosi para 14:00"],
  ["gift", "Mostër falas dhe paketim dhuratë në çdo porosi"],
  ["shield", "Çdo produkt origjinal, me faturë nga distributori"],
];

export const SKIN_TYPES = ["E thatë", "E yndyrshme", "Mikse", "Normale", "E ndjeshme", "Me akne"];
export const SORTS = ["Më të shiturat", "Çmimi më i ulët", "Çmimi më i lartë", "Uljet më të mëdha"];
export const CITIES = ["Tiranë", "Durrës", "Shkodër", "Vlorë", "Elbasan", "Korçë", "Fier", "Berat", "Lushnjë", "Tjetër"];
export const PAYMENTS: [string, string, string][] = [
  ["Cash në dorëzim", "Paguani korrierit kur ta keni porosinë në dorë.", "cash"],
  ["Kartë në dorëzim", "Korrieri ka POS. Paguani me kartë te dera.", "card"],
];
export const SLOTS = ["Sot, 14:00 deri 17:00", "Sot, 17:00 deri 20:00", "Nesër, 10:00 deri 14:00"];

export const CONCERNS: [string, string, string, string, string][] = [
  ["pore", "Pore dhe pika të zeza", "Shkëlqim, pore të zgjeruara", "E yndyrshme", "/img/texture.jpg"],
  ["drop", "Lëkurë e thatë", "Tendosje, lëkurë e zbehtë", "E thatë", "/img/ritual.jpg"],
  ["leaf", "Skuqje dhe ndjeshmëri", "Barrierë e dobësuar", "E ndjeshme", "/img/packaging.jpg"],
  ["sun", "Akne dhe njolla", "Pucrra dhe shenja që mbeten", "Me akne", "/img/hero.jpg"],
  ["eye", "Sy të lodhur", "Rrathë, fryrje, vija të holla", "", "/img/studio.jpg"],
];

export const ROUTINE_LINES: Record<string, string> = {
  "E yndyrshme": "Shkëlqim në mesditë dhe pore që duken? Ju duhet pastrim i thellë dhe hidratim i lehtë, jo krem i rëndë.",
  "E thatë": "Lëkurë që tendoset pas larjes? Ju duhet pastrim i butë dhe ujë që mbetet brenda gjithë natën.",
  Mikse: "Zona T me shkëlqim, faqe të thata? Ju duhen produkte që balancojnë, jo që luftojnë lëkurën.",
  "E ndjeshme": "Skuqje nga çdo produkt i ri? Ju duhen formula të qeta, pa parfum, që forcojnë barrierën.",
  "Me akne": "Pucrra që shkojnë dhe njolla që mbeten? Ju duhet të trajtoni të dyja, pa e tharë lëkurën.",
};

const STEP_CATS = [["Pastrues"], ["Tonikë", "Serume"], ["Serume", "Maska", "Sytë"]];

/** Ndërton rutinën me 3 hapa nga produktet në databazë. */
export function buildRoutine(all: Product[], skin: string): Product[] {
  const picked: Product[] = [];
  for (const cats of STEP_CATS) {
    const pool = all.filter((p) => cats.includes(p.category) && !picked.includes(p));
    const best =
      pool.find((p) => p.skin.includes(skin) && p.bestseller) ??
      pool.find((p) => p.skin.includes(skin)) ??
      pool.find((p) => p.bestseller) ??
      pool[0];
    if (best) picked.push(best);
  }
  return picked;
}

export const QUIZ: [string, [string, string, string][]][] = [
  ["Si ndihet lëkura juaj në mesditë?", [
    ["Me shkëlqim kudo", "E yndyrshme", "sun"],
    ["E tendosur, pak e thatë", "E thatë", "drop"],
    ["Shkëlqen vetëm zona T", "Mikse", "pore"],
    ["Skuqet lehtë", "E ndjeshme", "leaf"],
    ["Me pucrra që vijnë e shkojnë", "Me akne", "eye"],
  ]],
  ["Çfarë doni të ndryshoni më shumë?", [
    ["Poret dhe pikat e zeza", "Serume|E yndyrshme", "pore"],
    ["Njollat dhe tonin", "Serume|Me akne", "sun"],
    ["Hidratimin", "Serume|E thatë", "drop"],
    ["Sytë e lodhur", "Sytë|", "eye"],
    ["Skuqjet", "Tonikë|E ndjeshme", "leaf"],
  ]],
  ["Sa kohë keni në mëngjes?", [
    ["Dy minuta", "short", "clock"],
    ["Pesë minuta", "mid", "clock"],
    ["Sa të duhet", "long", "heart"],
  ]],
];

export function buildQuizResult(all: Product[], answers: string[]): Product[] {
  const base = buildRoutine(all, answers[0]);
  if (answers[2] !== "short") {
    const [cat, skin] = (answers[1] ?? "").split("|");
    const extra = all.find((p) => p.category === cat && (!skin || p.skin.includes(skin)) && !base.includes(p));
    if (extra) base.push(extra);
  }
  if (answers[2] === "long") {
    const mask = all.find((p) => p.category === "Maska" && !base.includes(p));
    if (mask) base.push(mask);
  }
  return base;
}

export const FEEL: Record<string, [string, string, string, number][]> = {
  Pastrues: [["Tekstura", "E lehtë", "E pasur", 30], ["Pas larjes", "E freskët", "E butë", 62], ["Aroma", "Pa aromë", "E theksuar", 18]],
  Tonikë: [["Tekstura", "Si ujë", "Esencë", 22], ["Përthithja", "Menjëherë", "E ngadaltë", 15], ["Aroma", "Pa aromë", "E theksuar", 12]],
  Serume: [["Tekstura", "Xhel", "Vaj", 35], ["Përthithja", "Menjëherë", "E ngadaltë", 25], ["Mbaresa", "Mat", "Me shkëlqim", 48]],
  Maska: [["Tekstura", "E lehtë", "E pasur", 70], ["Koha", "10 minuta", "Gjithë natën", 72], ["Aroma", "Pa aromë", "E theksuar", 20]],
  Sytë: [["Tekstura", "Xhel", "Krem", 45], ["Përthithja", "Menjëherë", "E ngadaltë", 30], ["Ndjesia", "E freskët", "Ushqyese", 38]],
  Buzë: [["Tekstura", "E lehtë", "E dendur", 78], ["Mbaresa", "Mat", "Me shkëlqim", 70], ["Aroma", "Pa aromë", "E theksuar", 45]],
};

export const EXPECT: Record<string, [string, string][]> = {
  Pastrues: [["Menjëherë", "Lëkurë e pastër, pa ndjesi tendosjeje."], ["Pas dy javësh", "Pikat e zeza dhe poret duken më pak."], ["Pas një muaji", "Tekstura më e lëmuar dhe e njëtrajtshme."]],
  Tonikë: [["Menjëherë", "Lëkura ndihet e qetë dhe e balancuar."], ["Pas dy javësh", "Poret më të pastra, më pak skuqje."], ["Pas një muaji", "Lëkurë më e lëmuar dhe më e ndritshme."]],
  Serume: [["Menjëherë", "Hidratim që ndihet, lëkurë e butë."], ["Pas dy javësh", "Ndryshim i dukshëm në teksturë."], ["Pas një muaji", "Ton më i njëtrajtshëm, lëkurë më e plotë."]],
  Maska: [["Menjëherë", "Lëkurë e mbushur dhe me shkëlqim."], ["Pas dy javësh", "Hidratim që zgjat gjithë ditën."], ["Pas një muaji", "Lëkurë më elastike dhe e pushuar."]],
  Sytë: [["Menjëherë", "Zona nën sy duket më e freskët."], ["Pas dy javësh", "Fryrja e mëngjesit ulet."], ["Pas një muaji", "Rrathët zbehen, vijat zbuten."]],
  Buzë: [["Menjëherë", "Buzë të buta që në mëngjes."], ["Pas dy javësh", "Pa lëkurë të plasaritur."], ["Pas një muaji", "Buzë të ushqyera në çdo stinë."]],
};
