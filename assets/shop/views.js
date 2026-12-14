import { artwork } from './artwork.js?v=60610663';
import { variants, tea, title, teaPrice, whatsapp } from './catalog.js';
export { variants, title, matches, filterCards, tea } from './catalog.js';

const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = new URL('./shop.css?v=60610663', import.meta.url).href;
document.head.append(styles);

// Use the site's React instance, router, modal, city list and catalog data.
export function createViews({
  React,
  asset,
  originalTitle,
  metadata,
  loadDetails,
  Copy,
  cities,
  phone,
  store,
  items,
  formatPrice,
  cards,
  ProductCrop,
}) {
  const { createElement: h, useState, useId, useEffect, useRef } = React;
  const referencePrice = teaPrice(items);
  const target = { target: '_blank', rel: 'noopener noreferrer' };
  const icon = (path, size = 21) =>
    h(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: path }),
    );
  const arrow = icon('M5 12h14m-6-6 6 6-6 6');
  const external = icon('M6 18 18 6M6 6h12v12', 18);
  const chat = icon('M21 11.6a9 9 0 0 1-13.4 8L3 21l1.35-4.4A9 9 0 1 1 21 11.6ZM8 10h8m-8 4h5');
  const pin = icon(
    'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Zm-4.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  );
  const zoom = icon(
    'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM7.5 10.5h6M10.5 7.5v6',
  );
  const label = (card, T) => title(card, T, originalTitle);
  function Shortcuts({ T, go }) {
    return h(
      'div',
      { className: 'qc-links' },
      [
        ['price-teas', 'Шайлар', 'Чаи'],
        ['catalog-equipment', 'Техника', 'Техника'],
        ['herbs', 'Kaspi · Шөп шайлары', 'Kaspi · Фиточаи'],
        ['all', 'Kaspi · Барлық тауар', 'Kaspi · Все товары'],
      ].map(([id, kk, ru]) =>
        h('button', { type: 'button', key: id, onClick: () => go(id) }, T([kk, ru]), external),
      ),
    );
  }
  function Pack({ card, small = false }) {
    const clip = 'pack' + useId().replace(/:/g, '');
    const info = variants[card.id] || artwork(card);
    if (!info) return h(ProductCrop, { card, crop: metadata(card).crop, detailId: clip });
    return h(
      'svg',
      {
        className: small ? 'catalog-product-crop qc-mini' : 'qc-pack',
        viewBox: info.box,
        'aria-hidden': true,
      },
      h('defs', null, h('clipPath', { id: clip }, h('path', { d: info.path, transform: info.transform }))),
      h('image', {
        href: asset(small ? card.thumbnail : card.pages[0]),
        width: card.width,
        height: card.height,
        preserveAspectRatio: 'none',
        clipPath: 'url(#' + clip + ')',
      }),
    );
  }
  function StorePhoto({ item, small = false, onMissing }) {
    const [failed, setFailed] = useState(false);
    if (failed)
      return h(
        'span',
        { className: 'qc-placeholder', 'aria-hidden': true },
        icon('M5 7h14l2 14H3L5 7ZM9 10V6a3 3 0 0 1 6 0v4', 50),
        'Kaspi',
      );
    return h('img', {
      className: 'qc-store-image',
      src: item.image,
      alt: small ? '' : item.name,
      loading: small ? 'lazy' : 'eager',
      decoding: 'async',
      referrerPolicy: 'no-referrer',
      onError: () => {
        setFailed(true);
        onMissing?.();
      },
    });
  }
  function ReadMore({ card, T }) {
    const [data, setData] = useState(null);
    const [attempt, retry] = useState(0);
    useEffect(() => {
      let active = true;
      loadDetails()
        .then((all) => {
          if (active) setData(all[card.id] || false);
        })
        .catch(() => {
          if (active) setData(false);
        });
      return () => {
        active = false;
      };
    }, [card.id, attempt]);
    if (data === null) return h('p', { role: 'status' }, T(['Жүктелуде…', 'Загружаем описание…']));
    if (!data)
      return h(
        'button',
        {
          className: 'text-link',
          onClick: () => {
            setData(null);
            retry((a) => a + 1);
          },
        },
        T(['Сипаттаманы қайта жүктеу', 'Загрузить описание ещё раз']),
      );
    return h(
      'div',
      { className: 'catalog-product-copy', lang: data.language },
      data.sections.map((section, i) => h(Copy, { key: i, section, T, first: i === 0 })),
    );
  }
  function Product({
    product: { card, kaspi },
    T,
    Link,
    Dialog,
    catalogHref,
    categoryLabel,
    selectedCity,
    onSelectCity,
  }) {
    const [missing, setMissing] = useState(false);
    const [large, setLarge] = useState(false);
    const [showBar, setBar] = useState(false);
    const heading = useRef(null),
      action = useRef(null);
    useEffect(() => {
      heading.current?.focus({ preventScroll: true });
      if (!window.IntersectionObserver) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          setBar(!entry.isIntersecting && entry.boundingClientRect.bottom < 90);
        },
        { rootMargin: '-90px 0px 0px' },
      );
      observer.observe(action.current);
      return () => observer.disconnect();
    }, []);
    const info = card && variants[card.id];
    const name = card ? label(card, T) : kaspi.name;
    const categoryId = card ? card.categoryId : kaspi.category;
    const category = categoryLabel(categoryId);
    const city = cities.find((c) => c.id === selectedCity) || cities[0];
    const size = info?.weight && T(info.weight);
    const value = kaspi ? kaspi.price : card.id === tea ? referencePrice : null;
    const price = value > 0 ? formatPrice(value) : null;
    const request = whatsapp(phone, T, [name, size].filter(Boolean).join(', '), T(city.name));
    const features = kaspi
      ? [category, 'Kaspi']
      : info ? [T(info.format), size].filter(Boolean) : metadata(card).features.map(T);
    const siblings = (kaspi
      ? items.filter((c) => c.id !== kaspi.id && c.category === categoryId)
      : cards.filter((c) => c.id !== card.id && (info ? variants[c.id] : c.categoryId === categoryId))
    ).slice(0, 3);
    const copy = (kk, ru) => T([kk, ru]);
    const inquiry = copy('WhatsApp-та сұрау', 'Уточнить в WhatsApp');
    const order = copy('Тапсырыс беру жолы', 'Как заказать');
    const zoomText = copy('Суретті үлкейту', 'Увеличить фото');
    const row = (text, children) =>
      h('details', { className: 'qc-row' }, h('summary', null, text), children);
    return h(
      'section',
      { className: 'qc-product wrap' },
      h(
        'nav',
        { className: 'qc-crumb', 'aria-label': copy('Навигация жолы', 'Навигация') },
        h(Link, { href: catalogHref }, '← ' + copy('Каталог', 'Каталог')),
        h('span', { 'aria-hidden': true }, '/'),
        h(Link, { href: catalogHref + '#shop-' + categoryId }, category),
      ),
      h(
        'div',
        { className: 'qc-grid' },
        h(
          'button',
          {
            type: 'button',
            className: 'qc-photo qc-hero',
            onClick: () => setLarge(true),
            disabled: missing,
            'aria-label': missing ? copy('Фото қолжетімсіз', 'Фото недоступно') : zoomText + ' · ' + name,
            'aria-haspopup': missing ? undefined : 'dialog',
          },
          card ? h(Pack, { card }) : h(StorePhoto, { item: kaspi, onMissing: () => setMissing(true) }),
          !missing && h('span', { className: 'qc-zoom' }, zoom),
        ),
        h(
          'div',
          { className: 'qc-details' },
          h('h1', { ref: heading, tabIndex: -1 }, name),
          h(
            'div',
            { className: 'qc-attributes' },
            (features.length ? features : [category]).map((f, i) => h('span', { key: i }, f)),
          ),
          h(
            'div',
            { className: 'qc-price' },
            h('strong', null, price || copy('Бағасы сұрау бойынша', 'Цена по запросу')),
            h(
              'span',
              null,
              price
                ? copy(
                    'Kaspi каталогындағы баға. Қазіргі бағаны дүкеннен тексеріңіз.',
                    'По каталогу Kaspi. Актуальную цену уточните в магазине.',
                  )
                : copy(
                    'Бағасы мен бар-жоғын үйлестірушіден сұраңыз.',
                    'Уточните стоимость и наличие у координатора.',
                  ),
            ),
          ),
          h(
            'label',
            { className: 'qc-city' },
            pin,
            copy('Қала', 'Город'),
            h(
              'select',
              { value: city.id, onChange: (e) => onSelectCity(e.target.value) },
              cities.map((c) => h('option', { value: c.id, key: c.id }, T(c.name))),
            ),
          ),
          h(
            'div',
            { className: 'qc-actions', ref: action },
            h('a', { className: 'qc-primary', href: request, ...target }, chat, inquiry, arrow),
            h(
              'a',
              { className: 'qc-kaspi', href: store, ...target },
              copy('Kaspi дүкені', 'Магазин Kaspi'),
              external,
            ),
          ),
          h(
            'p',
            { className: 'qc-note' },
            copy(
              'WhatsApp-та тауар атауы мен қала көрсетілген хабарлама ашылады. Оны өзіңіз жібересіз.',
              'В WhatsApp откроется черновик с названием товара и городом. Отправьте его сами.',
            ),
          ),
          kaspi
            ? row(
                copy('Өнім туралы', 'О товаре'),
                h('p', null, copy(
                  'Сипаттамалары мен бар-жоғын Kaspi дүкенінен нақтылаңыз.',
                  'Характеристики и наличие уточняйте в магазине Kaspi.',
                )),
              )
            : info
            ? row(
                copy('Өнім туралы', 'О товаре'),
                h(
                  'p',
                  null,
                  copy(
                    'Өнімнің құрамы мен қолдану тәсілін білу үшін тапсырыс бермес бұрын үйлестірушіден заттаңбаның фотосын сұраңыз.',
                    'Чтобы проверить состав и способ применения до заказа, попросите координатора прислать фото этикетки.',
                  ),
                ),
              )
            : row(
                copy('Сипаттама · түпнұсқа тілінде', 'Описание на языке оригинала'),
                h(ReadMore, { card, T }),
              ),
          row(
            order,
            h(
              'p',
              null,
              copy(
                'Қалаңызды таңдаңыз да, WhatsApp арқылы бағасы мен алу жолын нақтылаңыз. Kaspi дүкенінде тапсырыс бөлек рәсімделеді.',
                'Выберите город и уточните цену и способ получения в WhatsApp. В магазине Kaspi заказ оформляется отдельно.',
              ),
            ),
          ),
          row(
            copy('Филиалдың байланыс деректері', 'Контакты филиала'),
            h(
              'p',
              null,
              T(city.name),
              ', ',
              T(city.address),
              h('br'),
              h('a', { href: 'tel:' + city.tel }, city.phone),
            ),
          ),
        ),
      ),
      siblings.length > 0 &&
        h(
          'section',
          { className: 'qc-related' },
          h(
            'h2',
            null,
            info
              ? copy('«Ақ жүрек» өнімдері', 'Линейка «Ақ жүрек»')
              : copy('Осы санаттағы тауарлар', 'Ещё в этой категории'),
          ),
          h(
            'div',
            null,
            siblings.map((c) =>
              h(
                Link,
                {
                  key: c.id,
                  href: catalogHref + (kaspi ? 'kaspi/' + c.id + '/' :
                    c.id === tea ? 'aq-jurek/' : 'product/' + c.id + '/'),
                },
                h('span', { className: 'qc-thumb' }, kaspi
                  ? h(StorePhoto, { item: c, small: true })
                  : h(Pack, { card: c, small: true })),
                kaspi ? c.name : label(c, T),
                arrow,
              ),
            ),
          ),
        ),
      showBar &&
        !large &&
        h(
          'div',
          { className: 'qc-sticky' },
          h('strong', null, price || T(city.name)),
          h('a', { href: request, className: 'qc-primary', ...target }, chat, inquiry),
        ),
      large &&
        h(
          Dialog,
          {
            className: 'qc-dialog',
            label: zoomText,
            close: () => setLarge(false),
            closeLabel: copy('Жабу', 'Закрыть'),
          },
          kaspi ? h(StorePhoto, { item: kaspi }) : h(Pack, { card }),
          card && !info && row(
            copy('Түпнұсқа карточка', 'Оригинал карточки'),
            card.pages.map((src, i) =>
              h('img', { key: src, src: asset(src), alt: name + ' · ' + (i + 1), loading: 'lazy' }),
            ),
          ),
        ),
    );
  }
  return { Product, Pack, StorePhoto, Shortcuts };
}
