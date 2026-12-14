// Adapter for the published Pages build. Run on a clean copy of the entry file.
// Abort on changes to the compiled component signatures instead of silently breaking a release.
import { readFileSync, writeFileSync } from 'node:fs';
const entry = new URL('../assets/index-DO1PcPnH.js', import.meta.url);
let source = readFileSync(entry, 'utf8');
if (source.includes('import * as shopUI')) throw Error('Shop already connected');
function replace(before, after) {
  if (source.split(before).length !== 2) throw Error('Check Pages integration at ' + before);
  source = source.replace(before, () => after);
}
const start = source.indexOf('const mh=s=>String(s).normalize("NFKC")');
const end = source.indexOf('function Ff({card:', start);
if (start < 0 || end <= start || end - start > 400) throw Error('Search adapter changed');
replace(source.slice(start, end), 'function Uh(s,r){return shopUI.filterCards(s,r,Vu)}');
replace(
  'h.name.toLocaleLowerCase().includes(p.trim().toLocaleLowerCase())',
  'shopUI.matches(h.name,p)',
);
replace('I.toLocaleLowerCase().includes(he.toLocaleLowerCase())', 'shopUI.matches(I,he)');
replace('h.name.toLocaleLowerCase().includes(he.toLocaleLowerCase())', 'shopUI.matches(h.name,he)');
replace(
  'function R(h){const I=h?"":x.trim()',
  'function R(h){if(f===null)rememberQuery();const I=h?"":x.trim()',
);
replace(
  'h.altKey)return;const I=(f?p:x).trim()',
  'h.altKey)return;rememberQuery()}function rememberQuery(){const I=(f?p:x).trim()',
);
replace('const cp=s=>Rh.get(s)', 'const cp=s=>Rh.get(s==="shop/aq-jurek/"?Hu(shopUI.tea):s)');
replace(
  'const M=(h,I)=>Oe(r,Hu(h,I))',
  'const M=(h,I)=>Oe(r,h===shopUI.tea?"shop/aq-jurek/":Hu(h,I))',
);
replace(
  'L.href=location.origin+Oe(p,x??A)',
  'L.href=location.origin+Oe(p,j?.card?.id===shopUI.tea?"shop/aq-jurek/":x??A)',
);
replace(
  '$.href=location.origin+Oe(q,x??A)',
  '$.href=location.origin+Oe(q,j?.card?.id===shopUI.tea?"shop/aq-jurek/":x??A)',
);
replace('H=Vu(Z),R=', 'H=shopUI.title(Z,r,Vu),R=');
replace(
  'c.jsx(Ff,{card:Z,crop:T,detailId:R})',
  'c.jsx(shopViews.Pack,{card:Z,small:!0})',
);
replace(
  'children:V.map((M,L)=>c.jsx("span",{children:r(M)},L))',
  'children:(shopUI.variants[Z.id]?[shopUI.variants[Z.id].format]:V).map((M,L)=>c.jsx("span",{children:r(M)},L))',
);
replace('Жүрек ауруларын емдейтін шөп дәрі","Заболевания сердца', 'Жүрек","Сердце');
replace(
  'function Fp(){',
  'const shopViews=shopUI.createViews({React:U,asset:be,originalTitle:Vu,metadata:Ih,loadDetails:tp,Copy:ap,cities:Gt,phone:ku,store:sn,items:Ul,formatPrice:Gu,cards:Yh,ProductCrop:Ff});function Fp(){',
);
replace('_=j?Dh(j):null', '_=j?j.card?shopUI.title(j.card,R=>R[p==="kz"?0:1],Vu):Dh(j):null');
replace(
  'c.jsx(ip,{product:j,T:w,Link:we',
  'c.jsx(shopViews.Product,{product:j,...T,Link:we',
);
replace(
  'materialUrl:new URL(be(Qe.pages[0]),location.href).href',
  'materialUrl:location.origin+location.pathname',
);
replace(
  'meta[name="description"]\').content=M;',
  'meta[name="description"]\').content=_?w([`${_} · QAZAQ CLINIC. Бағасы мен бар-жоғын WhatsApp арқылы нақтылаңыз.`,`${_} · QAZAQ CLINIC. Уточните цену и наличие в WhatsApp.`]):M;',
);
replace(
  'he&&c.jsxs("div",{className:"catalog-search-state"',
  '!he&&c.jsx(shopViews.Shortcuts,{T:s,go:R}),he&&c.jsxs("div",{className:"catalog-search-state"',
);
replace(
  'categoryLabel:R=>Bu(w,R)}):x?V=',
  'categoryLabel:R=>Bu(w,R)},x):x?V=',
);
replace(
  'c.jsx("img",{src:h.image,alt:"",loading:"lazy",decoding:"async",referrerPolicy:"no-referrer"})',
  'c.jsx(shopViews.StorePhoto,{item:h,small:!0})',
);
writeFileSync(entry, 'import * as shopUI from "./shop/views.js?v=60610663";\n' + source);
