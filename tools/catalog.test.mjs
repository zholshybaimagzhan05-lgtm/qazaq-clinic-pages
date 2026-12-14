import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { artwork } from '../assets/shop/artwork.js';
import { filterCards, matches, teaPrice, tea, variants, whatsapp } from '../assets/shop/catalog.js';

test('Aq Jurek searches match each format without merging the products', () => {
  const cards = Object.keys(variants).map((id) => ({ id, title: variants[id].name[0] }));
  const fallback = (card) => card.title;
  for (const spelling of ['Ақ жүрек', 'Ак журек', 'AQ JÚREK', 'Aq Zhurek', ' ак-журек ']) {
    assert.deepEqual(filterCards(cards, spelling, fallback), cards);
    assert.equal(matches('QAZAQCLINIC сбор трав AQ JÚREK ShAI 150', spelling), true);
  }
  assert.deepEqual(
    filterCards(cards, 'ак журек 150', fallback).map((card) => card.id),
    [tea],
  );
  assert.equal(matches('Термосы и сумки', 'жүрек'), false);
  assert.equal(matches('Шайлар тізімі', 'шайлар'), true);
  assert.equal(matches('Қара зере', 'кара зере'), true);
  assert.equal(matches('Астана', '???'), false);
});
test('Reference price is absent if missing, for another weight or conflicting', () => {
  const a = { name: 'QAZAQCLINIC сбор трав AQ JÚREK ShAI 150', price: 16280 };
  const b = { ...a, name: 'QAZAQCLINIC BY SULEIMEN сбор трав AQ JÚREK ShAIY 150' };
  assert.equal(teaPrice([a, b]), 16280);
  assert.equal(teaPrice([a, { ...b, price: 100 }]), null);
  assert.equal(teaPrice([{ ...a, name: 'AQ JÚREK ShAI 1500' }]), null);
  assert.equal(teaPrice([]), null);
});
test('WhatsApp drafts only use the selected product, language and city', () => {
  for (const lang of [0, 1]) {
    const link = new URL(
      whatsapp('+7 (700) 600-88-88', (pair) => pair[lang], 'Ақ жүрек & 150 г', 'Ақтау'),
    );
    assert.equal(link.origin + link.pathname, 'https://wa.me/77006008888');
    assert.deepEqual([...link.searchParams.keys()], ['text']);
    const text = link.searchParams.get('text');
    assert.ok(text.includes('Ақтау') && text.includes('Ақ жүрек & 150 г'));
    assert.ok(text.startsWith(lang ? 'Здравствуйте' : 'Сәлеметсіз бе'));
  }
});
test('New paths and the legacy deep links load the same shop entry', () => {
  for (const lang of ['kz', 'ru']) {
    for (const path of ['aq-jurek', 'product/' + tea]) {
      const page = readFileSync(
        new URL('../' + lang + '/shop/' + path + '/index.html', import.meta.url),
        'utf8',
      );
      assert.match(page, /index-DO1PcPnH\.js/);
      assert.match(page, /noindex/);
    }
  }
});

test('Every clinic package and store listing has both localized routes', () => {
  const bundle = readFileSync(new URL('../assets/index-DO1PcPnH.js', import.meta.url), 'utf8');
  const catalog = bundle.split("Mh=JSON.parse('")[1].split("'),Oh={")[0];
  const cards = JSON.parse(catalog.replaceAll("\\'", "'").replaceAll('\\\\', '\\'));
  const ids = cards.map(c => c.id);
  assert.equal(new Set(ids).size, 349);
  for (const card of cards) {
    const clip = variants[card.id] || artwork(card);
    assert.ok(clip, card.id);
    const [x, y, w, h] = clip.box.split(' ').map(Number);
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0, card.id);
    assert.ok(x + w <= card.width + 0.01 && y + h <= card.height + 0.01, card.id);
    assert.doesNotMatch(clip.path, /NaN|undefined|Infinity/);
    for (const file of [card.thumbnail, ...card.pages]) {
      assert.ok(readFileSync(new URL('../assets/qazaq/' + file, import.meta.url)).length);
    }
  }
  const store = Array.from({ length: 74 }, (_, i) => String(i + 1));
  for (const lang of ['kz', 'ru']) {
    for (const [kind, entries] of [['product', ids], ['kaspi', store]]) {
      const folder = new URL('../' + lang + '/shop/' + kind + '/', import.meta.url);
      assert.deepEqual(new Set(readdirSync(folder)), new Set(entries));
      for (const id of entries) {
        const page = readFileSync(new URL(id + '/index.html', folder), 'utf8');
        assert.match(page, /index-DO1PcPnH\.js/);
      }
    }
  }
});
