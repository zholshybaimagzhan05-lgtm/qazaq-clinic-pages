// Recognize the same query in Kazakh, Russian keyboard spelling and Latin script.
const letters = {
  а: 'a',
  ә: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  ғ: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'j',
  з: 'z',
  и: 'i',
  й: 'i',
  к: 'k',
  қ: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  ң: 'n',
  о: 'o',
  ө: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ұ: 'u',
  ү: 'u',
  ф: 'f',
  х: 'h',
  һ: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sh',
  ы: 'y',
  і: 'i',
  э: 'e',
  ю: 'yu',
  я: 'ya',
  ь: '',
  ъ: '',
  q: 'k',
  ı: 'i',
};
export function normalize(text) {
  return String(text)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[а-яёәғқңөұүһіqı]/gu, (ch) => letters[ch])
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/zh/g, 'j')
    .replace(/shay/g, 'shai')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
export function matches(value, query) {
  const raw = query.trim().toLowerCase();
  if (!raw || value.toLowerCase().includes(raw)) return true;
  const terms = normalize(raw);
  if (!terms) return false;
  const candidate = normalize(value);
  return terms.split(' ').every((word) => candidate.includes(word));
}

export const tea = '1l3DNMFO-onGYp7KVg-Olsp9ADfmCSnlo';
const bottle = '1nF-tq2fkP8moFmeAtaD4yPNks08kg6Uq';
const alternate = '1Zarr7oK2gTtX_f_9eVgO_Sar8jJNInj0';
export const variants = {
  [tea]: {
    name: ['Ақ жүрек шайы', 'Чай «Ақ жүрек»'],
    format: ['Шөп шайы', 'Травяной чай'],
    weight: ['150 г', '150 г'],
    // Coordinates in the original product artwork, preserving the actual label.
    box: '610 985 500 803',
    path: 'M614 1030 Q614 1021 624 1019 L750 992 Q760 989 778 990 L1068 1006 Q1107 1009 1107 1025 L1100 1702 Q1100 1713 1092 1718 L1012 1775 Q990 1787 942 1781 L638 1735 Q617 1731 617 1717 Z',
  },
  [bottle]: {
    name: ['Ақ жүрек · сұйық түрі', '«Ақ жүрек» во флаконе'],
    format: ['Сұйық түрі', 'Жидкая форма'],
    box: '605 851 420 1055',
    path: 'M801 922V873 Q801 860 816 860H938 Q949 860 949 873V925H936V972 Q1018 1007 1018 1080V1800Q1014 1849 964 1866L827 1880 A137 137 0 1 1 725 1624 L725 1080Q720 1007 809 971V925Z',
  },
  [alternate]: {
    name: ['Ақ жүрек · AQ JÚREK SHAI', 'Чай AQ JÚREK SHAI'],
    format: ['Шөп шайы', 'Травяной чай'],
    box: '585 1056 750 854',
    path: 'M832 1088Q832 1068 859 1068H1303Q1330 1068 1330 1085V1138H1325V1866Q1325 1900 1280 1900H863Q845 1900 836 1877 A163 163 0 1 1 835 1600 L835 1138Z',
  },
};
export function title(card, T, fallback) {
  return variants[card.id] ? T(variants[card.id].name) : fallback(card);
}
export function filterCards(cards, query, fallback) {
  if (!query.trim()) return cards;
  return cards.filter((card) => {
    const info = variants[card.id];
    return matches(
      [
        card.title,
        fallback(card),
        ...(info?.name || []),
        ...(info?.format || []),
        ...(info?.weight || []),
      ].join(' '),
      query,
    );
  });
}
// Only show a catalog reference when the 150 g tea listings agree.
export function teaPrice(items) {
  const prices = items
    .filter((item) => /\bak jurek shaiy? 150\b/.test(normalize(item.name)))
    .map((item) => item.price);
  return prices.length && prices[0] > 0 && prices.every((p) => p === prices[0]) ? prices[0] : null;
}
export function whatsapp(phone, T, name, city) {
  const message = T([
    `Сәлеметсіз бе! Мені «${name}» қызықтырады. Қалам — ${city}. Бағасы мен бар-жоғын, қалай алуға болатынын нақтылап бересіз бе?`,
    `Здравствуйте! Меня интересует ${name}. Мой город — ${city}. Подскажите, пожалуйста, цену, наличие и способы получения.`,
  ]);
  return 'https://wa.me/' + phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(message);
}
