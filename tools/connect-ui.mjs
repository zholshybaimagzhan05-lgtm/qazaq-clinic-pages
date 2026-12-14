// Apply the reviewed UI bindings after tools/connect-shop.mjs on the original Pages build.
import { readFileSync, writeFileSync } from 'node:fs';
const entry = new URL('../assets/index-DO1PcPnH.js', import.meta.url);
let bundle = readFileSync(entry, 'utf8');
function bind(from, to) {
  if (bundle.split(from).length !== 2) throw Error('Check Pages binding: ' + from);
  bundle = bundle.replace(from, () => to);
}
bind(
  'function Fp(){',
  `const clinic=createClinic({
  React:U,Link:we,url:Oe,Dialog:Yi,asset:be,formatPrice:Gu,
  branches:Pa,map:{project:Xh,outline:Lp,width:Zu,height:qu},
  cities:Gt,doctors:Pu,services:Xu,studies:Yu,FAQ:Ii,Detail:xh,
  matches:shopUI.matches
});function Fp(){`,
);
bind(
  'c.jsx(Kp,{lang:p,page:A,productPath:x,T:w,book:Z})',
  'c.jsx(clinic.Header,{...T,page:A,productPath:x})',
);
bind('[f,b]=U.useState("astana"),{lang:p,page:A', '[f,b]=clinic.useCity(),{lang:p,page:A');
bind('c.jsx(Jf,{T:s,page:f,book:v},`${r}/${f}`)', 'null');
bind('c.jsx(wp,{T:s,lang:r,book:v})', 'c.jsx(clinic.Hero,{T:s,lang:r,book:v,selectedCity:d})');
bind(
  'r(["Қаланы таңдаңыз; қабылдауды үйлестіруші келіседі","Выберите город; приём согласует координатор"])',
  'r(Gt.find(city=>city.id===d)?.name??["Жазылу кезінде нақтылау","Уточняется при записи"])',
);
const branchStart = bundle.indexOf('c.jsxs("section",{className:"section home-branches wrap"');
const branchEnd = bundle.indexOf('c.jsxs("section",{className:"home-welcome wrap"', branchStart);
if (branchStart < 0 || branchEnd <= branchStart || branchEnd - branchStart > 600) {
  throw Error('Check the branch locator in the home layout');
}
bind(
  bundle.slice(branchStart, branchEnd),
  'c.jsx(clinic.Branches,{T:s,book:v,selectedCity:d,onSelectCity:f}),',
);
const start = bundle.indexOf('c.jsxs("section",{className:"home-services wrap"');
const end = bundle.indexOf('c.jsx("section",{className:"home-learning wrap"', start);
if (start < 0 || end - start > 1250 || end < start) throw Error('Check home layout');
bind(bundle.slice(start, end), 'c.jsx(clinic.Explore,{T:s,lang:r}),');
bind('V=c.jsx(kp,{...T})', 'V=c.jsx(clinic.Services,{...T,section:location.hash.slice(1)})');
bind('const R=_??w(((B=Fa.find', 'const R=_??w(A==="courses"?["Курстар","Курсы"]:((B=Fa.find');
bind('p[r].toLocaleLowerCase().includes(d.toLocaleLowerCase())', 'clinic.matchStudy(p,d)');
bind(
  'c.jsx("main",{id:"main",ref:Q,children:V}',
  'c.jsx("main",{id:"main","data-page":A||"home",ref:Q,children:V}',
);
// Use one release identifier for the homepage entry, component and its stylesheet.
const release = '60610663';
writeFileSync(entry, `import {createClinic} from "./ui/clinic.js?v=${release}";\n` + bundle);
for (const path of ['', 'main/', 'ru/', 'ru/main/', 'kz/', 'kz/main/', 'kz/shop/', 'ru/shop/']) {
  const home = new URL('../' + path + 'index.html', import.meta.url);
  const html = readFileSync(home, 'utf8');
  writeFileSync(
    home,
    html.replace(/index-DO1PcPnH\.js(?:\?v=[a-z0-9]+)?"/, `index-DO1PcPnH.js?v=${release}"`),
  );
}
