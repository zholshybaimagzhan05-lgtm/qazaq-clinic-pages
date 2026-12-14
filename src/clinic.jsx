// Build with esbuild src/clinic.jsx --jsx-factory=h --jsx-fragment=Fragment --charset=utf8 --outfile=assets/ui/clinic.js
const sheet = document.createElement('link');
sheet.rel = 'stylesheet';
const styles = new URL('./clinic.css', import.meta.url);
styles.search = new URL(import.meta.url).search;
sheet.href = styles.href;
document.head.append(sheet);

const serviceRoute = 'qyzmetter-darigerler';
const icons = {
  pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  up: 'M5 19 19 5M6 5h13v13',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  home: 'm3 10 9-8 9 8v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 3v4m8-4v4M3 10h18',
  bag: 'M5 8h14l2 13H3ZM9 9V6a3 3 0 1 1 6 0v3',
  search: 'M17 17l4.5 4.5M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  clear: 'M6 6l12 12M18 6 6 18',
};
const art = {
  consult: 0,
  uzi: 1,
  herbs: 2,
  branches: 3,
  heart: 4,
  digestion: 5,
  immune: 6,
  shop: 7,
  courses: 8,
};
const tabs = [
  ['', 'home', ['Басты бет', 'Главная']],
  [serviceRoute, 'grid', ['Қызметтер', 'Услуги']],
  ['book', 'calendar', ['Жазылу', 'Запись']],
  ['shop', 'bag', ['Дүкен', 'Магазин']],
  ['menu', 'menu', ['Мәзір', 'Меню']],
];
const nav = [
  [serviceRoute, ['Қызметтер', 'Услуги']],
  ['uzi', ['УЗИ', 'УЗИ']],
  ['shop', ['Дүкен', 'Магазин']],
  ['courses', ['Курстар', 'Курсы']],
  ['#branches', ['Филиалдар', 'Филиалы']],
  ['#about', ['Клиника туралы', 'О клинике']],
  ['bas-dariger', ['Бас дәрігер', 'Главный врач']],
  ['algashqy-komek', ['Алғашқы көмек курстары', 'Курсы первой помощи']],
  ['massazh-kurstary', ['Массаж курстары', 'Курсы массажа']],
];
export function createClinic({
  React,
  Link,
  url,
  Dialog,
  asset,
  formatPrice,
  cities,
  doctors,
  services,
  studies,
  FAQ,
  Detail,
  matches,
}) {
  const { createElement: h, Fragment, useEffect, useState, useRef } = React;
  const path = (lang, route) => (route.startsWith('#') ? url(lang) + route : url(lang, route));
  function Icon({ name, size = 22 }) {
    return (
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={icons[name]} />
      </svg>
    );
  }
  function Art({ type }) {
    const n = art[type];
    return (
      <span
        aria-hidden="true"
        className={'cl-art cl-' + type}
        style={{ backgroundPosition: (n % 3) * 50 + '% ' + Math.floor(n / 3) * 50 + '%' }}
      />
    );
  }
  function useCity() {
    const [selected, choose] = useState(() => {
      try {
        const value = localStorage.getItem('qazaq.city');
        if (cities.some((c) => c.id === value)) return value;
      } catch {}
      return 'astana';
    });
    function setCity(id) {
      if (!cities.some((c) => c.id === id)) return;
      try {
        localStorage.setItem('qazaq.city', id);
      } catch {}
      choose(id);
    }
    return [selected, setCity];
  }
  function Header({ page, productPath, lang, T, book, selectedCity, onSelectCity }) {
    const [panel, show] = useState('');
    useEffect(() => {
      show('');
    }, [page, productPath, lang]);
    const city = cities.find((c) => c.id === selectedCity);
    const close = () => show('');
    const visit = () => {
      close();
      if (page === 'shop') book('', selectedCity, false, null, { kind: 'appointment' });
      else if (page === 'bas-dariger')
        book(T(['Сүлеймен Маралбайдың қабылдауы', 'Приём Сулеймена Маралбая']));
      else book();
    };
    const langPath = (l) =>
      url(l, productPath ?? page) +
      (page === 'shop' && !productPath ? location.search + location.hash : location.hash);
    const menu = T(['Мәзір', 'Меню']),
      where = T(['Қаланы таңдаңыз', 'Выберите город']);
    return (
      <>
        <header className="cl-header">
          <div className="wrap cl-inner">
            <Link className="cl-brand" href={url(lang)} aria-label="QAZAQ CLINIC">
              <img
                src={asset('brand/logo-green.png')}
                alt="QAZAQ CLINIC by Suleimen"
                width="160"
                height="32"
              />
            </Link>
            <nav className="cl-desktop" aria-label={T(['Бөлімдер', 'Разделы'])}>
              {nav.slice(0, 4).map(([route, title]) => (
                <Link
                  key={route}
                  href={path(lang, route)}
                  aria-current={page === route ? 'page' : undefined}
                >
                  {T(title)}
                </Link>
              ))}
            </nav>
            <button
              className="cl-location"
              onClick={() => show('city')}
              aria-haspopup="dialog"
              aria-label={where + ' · ' + T(city.name)}
            >
              <Icon name="pin" size={18} />
              <span>{T(city.name)}</span>
              <Icon name="down" size={14} />
            </button>
            <div className="cl-languages">
              {['kz', 'ru'].map((l) => (
                <Link
                  lang={l === 'kz' ? 'kk' : 'ru'}
                  key={l}
                  href={langPath(l)}
                  aria-current={lang === l ? 'true' : undefined}
                >
                  {l.toUpperCase()}
                </Link>
              ))}
            </div>
            <button className="cl-book" onClick={visit}>
              {T(['Жазылу', 'Записаться'])}
              <Icon name="up" size={17} />
            </button>
            <button
              className="cl-menu"
              aria-label={menu}
              aria-haspopup="dialog"
              onClick={() => show('menu')}
            >
              <Icon name="menu" size={24} />
            </button>
          </div>
        </header>
        <nav className="cl-dock" aria-label={T(['Жылдам өту', 'Быстрый переход'])}>
          {tabs.map(([route, icon, caption]) => {
            const body = (
              <>
                <span>
                  <Icon name={icon} />
                </span>
                {T(caption)}
              </>
            );
            if (route === 'book' || route === 'menu')
              return (
                <button
                  key={route}
                  className={'cl-tab-' + route}
                  onClick={route === 'book' ? visit : () => show('menu')}
                >
                  {body}
                </button>
              );
            return (
              <Link
                key={route}
                href={path(lang, route)}
                aria-current={
                  page === route || (page === 'uzi' && route === serviceRoute) ? 'page' : undefined
                }
              >
                {body}
              </Link>
            );
          })}
        </nav>
        {panel && (
          <Dialog
            label={panel === 'city' ? where : menu}
            className="cl-panel"
            closeLabel={T(['Жабу', 'Закрыть'])}
            close={close}
          >
            <h2>{panel === 'city' ? where : menu}</h2>
            {panel === 'city'
              ? cities.map((c) => (
                  <button
                    key={c.id}
                    className="cl-option"
                    aria-pressed={city.id === c.id}
                    onClick={() => {
                      onSelectCity(c.id);
                      close();
                    }}
                  >
                    <span>
                      {T(c.name)}
                      <small>{T(c.address)}</small>
                    </span>
                    {city.id === c.id ? '✓' : null}
                  </button>
                ))
              : [...nav, ['', ['Басты бет', 'Главная']]].map(([route, title]) => (
                  <Link className="cl-option" key={route} href={path(lang, route)} onClick={close}>
                    {T(title)}
                    <Icon name="right" size={18} />
                  </Link>
                ))}
          </Dialog>
        )}
      </>
    );
  }
  function Figures({ T }) {
    const ref = useRef(null);
    useEffect(() => {
      if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let frame;
      const nodes = [...ref.current.querySelectorAll('b')];
      const render = (t) =>
        nodes.forEach(
          (n) => (n.textContent = Math.round(Number(n.dataset.end) * t).toLocaleString('ru-RU')),
        );
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        function run(now) {
          const t = Math.min(1, Math.max(0, (now - start) / 800));
          render(1 - (1 - t) ** 3);
          if (t < 1) frame = requestAnimationFrame(run);
        }
        frame = requestAnimationFrame(run);
      });
      observer.observe(ref.current);
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        render(1);
      };
    }, []);
    return (
      <ul className="cl-metrics wrap" ref={ref}>
        {[
          [11, '', ['филиал', 'филиалов']],
          [100000, '+', ['пациент', 'пациентов']],
          [10, T(['+ жыл', '+ лет']), ['тәжірибе', 'опыта']],
          [150, '+', ['маман', 'специалистов']],
        ].map(([n, s, label]) => (
          <li key={n}>
            <strong>
              <b data-end={n}>{n.toLocaleString('ru-RU')}</b>
              {s}
            </strong>
            {T(label)}
          </li>
        ))}
      </ul>
    );
  }
  function Search({ T, value, change, home = false }) {
    const text = T(
      home ? ['Қызмет не дәрігер іздеу', 'Найти услугу или врача'] : ['Қызметті іздеу', 'Поиск по услугам'],
    );
    return (
      <div className="cl-search">
        <Icon name="search" />
        <input
          type="search"
          aria-label={text}
          placeholder={text}
          value={value}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') change('');
          }}
        />
        {value && (
          <button aria-label={T(['Тазалау', 'Очистить'])} onClick={() => change('')}>
            <Icon name="clear" />
          </button>
        )}
      </div>
    );
  }
  function Hero({ T, lang, book, selectedCity }) {
    const [query, search] = useState('');
    const box = useRef(null);
    useEffect(() => {
      if (!matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 900px)').matches) return;
      const el = box.current;
      let frame;
      const move = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.setProperty(
            '--shift',
            Math.max(0, Math.min(18, -el.getBoundingClientRect().top * 0.055)) + 'px',
          );
        });
      };
      window.addEventListener('scroll', move, { passive: true });
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', move);
      };
    }, []);
    return (
      <>
        <section className="cl-sky" ref={box}>
          <div className="cl-scenery">
            <picture>
              <source
                media="(max-aspect-ratio: 9/10)"
                srcSet={asset('hero-glass-green-mobile-v1.webp')}
              />
              <img
                src={asset('hero-glass-green-v1.webp')}
                alt=""
                width="1676"
                height="938"
                fetchPriority="high"
              />
            </picture>
            <i />
            <i />
          </div>
          <div className="wrap cl-copy">
            <h1>{T(['ТАБИҒИ ШӨП\nДӘРІЛЕРІМЕН\nКЕШЕНДІ ЕМДЕУ', 'КОМПЛЕКСНОЕ\nЛЕЧЕНИЕ\nТРАВАМИ'])}</h1>
            <button onClick={() => book()} className="cl-book">
              {T(['Жазылу', 'Записаться'])}
              <Icon name="arrow" />
            </button>
          </div>
        </section>
        <section className="wrap cl-quick">
          <Search home T={T} value={query} change={search} />
          {query.trim() ? (
            <Results
              selectedCity={selectedCity}
              T={T}
              lang={lang}
              query={query}
              book={book}
              group="all"
              clear={() => search('')}
            />
          ) : (
            <>
              <div className="cl-section-title">
                <h2>{T(['Клиника қызметтері', 'Услуги клиники'])}</h2>
                <Link href={url(lang, serviceRoute)}>
                  {T(['Барлығы', 'Все'])}
                  <Icon name="up" size={18} />
                </Link>
              </div>
              <div className="cl-tiles">
                {[
                  ['consult', serviceRoute + '#consult', ['Дәрігер кеңесі', 'Консультация']],
                  ['uzi', 'uzi', ['УЗИ', 'УЗИ']],
                  ['herbs', serviceRoute + '#herbs', ['Фитотерапия', 'Фитотерапия']],
                  ['branches', '#branches', ['Филиалдар', 'Филиалы']],
                ].map(([type, route, text]) => (
                  <Link key={route} href={path(lang, route)} className={'cl-tile tone-' + type}>
                    <Art type={type} />
                    <strong>{T(text)}</strong>
                    <Icon name="up" size={19} />
                  </Link>
                ))}
              </div>
            </>
          )}
        </section>
        <Figures T={T} />
      </>
    );
  }
  function Explore({ T, lang }) {
    return (
      <section className="wrap cl-explore">
        {nav.slice(2, 4).map(([route, text]) => (
          <Link key={route} className={'cl-tile tone-' + route} href={path(lang, route)}>
            <Art type={route} />
            <strong>{T(text)}</strong>
            <Icon name="up" />
          </Link>
        ))}
      </section>
    );
  }
  function matchStudy(study, q) {
    const query = q
      .trim()
      .replace(/почки/gi, 'поч')
      .replace(/бүйректер/gi, 'бүйрек');
    return matches(
      [study.kz, study.ru, 'узи удз ultrasound ультрадыбыстық ультразвуковая диагностика'].join(' '),
      query,
    );
  }
  function StudyList({ T, lang, items, book, compact }) {
    const [showAll, expand] = useState(false);
    const shown = compact && !showAll ? items.slice(0, 3) : items;
    return (
      <section className="cl-studies">
        <div className="cl-section-title">
          <h2>УЗИ</h2>
          <span>{T(['Тек Алматыда', 'Только в Алматы'])}</span>
        </div>
        <p>{T([items.length + ' зерттеу', 'Исследований: ' + items.length])}</p>
        {shown.map((item) => (
          <details key={item.id} className="cl-study">
            <summary>
              <span>{item[lang]}</span>
              <small>
                <strong>{formatPrice(item.price)}</strong> · {item[lang + 'Duration']}
              </small>
              <Icon name="right" size={19} />
            </summary>
            {item[lang + 'Note'] && <p>{item[lang + 'Note']}</p>}
            <p>{T(['Алматы, Қабдолов көшесі, 16', 'Алматы, ул. Кабдолова, 16'])}</p>
            <button className="cl-book" onClick={() => book(item[lang], 'almaty', true)}>
              {T(['УЗИ-ге жазылу', 'Записаться на УЗИ'])}
              <Icon name="arrow" size={18} />
            </button>
          </details>
        ))}
        <div className="cl-more">
          {compact && items.length > 3 && (
            <button onClick={() => expand(!showAll)}>
              {showAll ? T(['Жию', 'Свернуть']) : T(['Барлығын көрсету', 'Показать все'])}{' '}
              <Icon name="down" size={17} />
            </button>
          )}
          <Link href={url(lang, 'uzi')}>
            {T(['УЗИ туралы', 'Об УЗИ'])}
            <Icon name="up" size={17} />
          </Link>
        </div>
      </section>
    );
  }
  function Service({ item, T, lang, book, selectedCity, expanded, toggle }) {
    return (
      <article className="cl-service" id={item.id}>
        <button className={'cl-tile tone-' + item.id} aria-expanded={expanded} onClick={toggle}>
          <Art type={item.id} />
          <strong>{T(item.name)}</strong>
          <span className="cl-action">
            {T(expanded ? ['Жию', 'Свернуть'] : ['Толығырақ', 'Подробнее'])}{' '}
            <Icon name={expanded ? 'down' : 'up'} size={16} />
          </span>
        </button>
        {expanded && <Detail d={item} T={T} lang={lang} city={selectedCity} book={book} />}
      </article>
    );
  }
  function Results({ T, lang, query, group, book, selectedCity, section, clear }) {
    const [open, toggle] = useState(section);
    useEffect(() => toggle(section), [section]);
    const searching = !!query.trim();
    const consult =
      group !== 'uzi'
        ? services.filter((s) => s.kind !== 'uzi' && matches([...s.name, ...s.text].join(' '), query))
        : [];
    const people =
      group === 'doctors' || (group === 'all' && searching)
        ? doctors.filter((p) =>
            matches([...p.name, ...p.role, p.kind === 'uzi' ? 'УЗИ УДЗ' : ''].join(' '), query),
          )
        : [];
    const exams = group === 'all' || group === 'uzi' ? studies.filter((s) => matchStudy(s, query)) : [];
    const service = (item) => (
      <Service
        key={item.id}
        {...{ item, T, lang, book, selectedCity }}
        expanded={open === item.id}
        toggle={() => toggle(open === item.id ? null : item.id)}
      />
    );
    const directions = group === 'doctors' ? [] : consult;
    const total = directions.length + exams.length + people.length;
    return (
      <div className="cl-results">
        {searching && (
          <p role="status" className="cl-count">
            {T(['Нәтиже саны', 'Найдено'])} · {total}
          </p>
        )}
        {!total && (
          <div className="cl-none">
            <h3>{T(['Ештеңе табылмады', 'Ничего не найдено'])}</h3>
            <button onClick={clear}>{T(['Іздеуді тазалау', 'Сбросить поиск'])}</button>
          </div>
        )}
        {!!people.length && (
          <div className="cl-people">
            {people.map((person) => (
              <Link key={person.id} href={url(lang, person.route)}>
                <img src={asset(person.photo)} alt="" />
                <span>
                  <strong>{T(person.name)}</strong>
                  {T(person.role)}
                </span>
                <Icon name="right" />
              </Link>
            ))}
          </div>
        )}
        <div className="cl-columns">
          {directions.some((item) => item.id === 'consult') &&
            service(directions.find((item) => item.id === 'consult'))}
          {!!exams.length && (
            <StudyList {...{ T, lang, book }} items={exams} compact={!searching && group === 'all'} />
          )}
          {directions.some((item) => item.id !== 'consult') && (
            <section className="cl-other">
              <h2>{T(['Кеңес беру бағыттары', 'Направления консультаций'])}</h2>
              <div>{directions.filter((item) => item.id !== 'consult').map(service)}</div>
            </section>
          )}
        </div>
      </div>
    );
  }
  function Services({ T, lang, section, book, selectedCity }) {
    const [query, search] = useState('');
    const [group, filter] = useState('all');
    useEffect(() => {
      if (section) {
        filter('all');
        search('');
        requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView({ block: 'start' }));
      }
    }, [section]);
    return (
      <div className="wrap cl-services">
        <Link className="cl-back" href={url(lang)}>
          ← {T(['Басты бет', 'Главная'])}
        </Link>
        <h1>{T(['Клиника қызметтері', 'Услуги клиники'])}</h1>
        <Search T={T} value={query} change={search} />
        <div className="cl-filters">
          {[
            ['all', ['Барлығы', 'Все']],
            ['consult', ['Кеңес', 'Консультации']],
            ['uzi', ['УЗИ', 'УЗИ']],
            ['doctors', ['Дәрігерлер', 'Врачи']],
          ].map(([key, caption]) => (
            <button key={key} aria-pressed={group === key} onClick={() => filter(key)}>
              {T(caption)}
            </button>
          ))}
        </div>
        <Results
          {...{ T, lang, query, group, book, selectedCity, section }}
          clear={() => {
            search('');
            filter('all');
          }}
        />
        <FAQ T={T} />
      </div>
    );
  }
  return { Hero, Header, Services, Explore, useCity, matchStudy };
}
