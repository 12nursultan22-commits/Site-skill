// Кафе деректері
const CAFE = {
  whatsapp: "77473614783",
  phoneText: "+7 747 361 47 83",
  address: "Жастық 5 N",
  hours: "9:00–00:00",
  instagram: "cafe_aisha_kandyagash",
};

const TEXT = {
  kk: { title: "Айша кафесі мәзірі", menu: "Мәзір", cafe: "Айша отбасылық кафесі", contacts: "Байланыс", address: "Мекенжай", hours: "Жұмыс уақыты", picked: "Таңдағаным", close: "Жабу", total: "Барлығы", note: "Осы тізімді даяшыға көрсетіңіз немесе WhatsApp-қа жіберіңіз.", send: "WhatsApp-қа жіберу", clear: "Тізімді тазалау", cleared: "Тізім тазаланды", undo: "Қайтару", empty: "Тізім бос. Тағамның жанындағы «+» белгісін басыңыз.", add: "Тізімге қосу", less: "Азайту", more: "Көбейту", gift: "Сыйлыққа", hello: "Сәлеметсіз бе! Мәзірден таңдағаным:", cats: "Мәзір бөлімдері", lang: "Тіл", count: n => `${n} тағам` },
  ru: { title: "Меню кафе «Айша»", menu: "Меню", cafe: "Семейное кафе «Айша»", contacts: "Контакты", address: "Адрес", hours: "Время работы", picked: "Мой выбор", close: "Закрыть", total: "Итого", note: "Покажите этот список официанту или отправьте в WhatsApp.", send: "Отправить в WhatsApp", clear: "Очистить список", cleared: "Список очищен", undo: "Вернуть", empty: "Список пуст. Нажмите «+» рядом с блюдом.", add: "Добавить в список", less: "Меньше", more: "Больше", gift: "В подарок", hello: "Здравствуйте! Мой выбор из меню:", cats: "Разделы меню", lang: "Язык", count: n => { const a = n % 10, b = n % 100; return `${n} ${a === 1 && b !== 11 ? "блюдо" : a > 1 && a < 5 && (b < 12 || b > 14) ? "блюда" : "блюд"}`; } },
};

const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") + "\u00a0₸";

// Барлық тағам бір тізімге жиналады: id -> мәлімет
const DISHES = new Map();
for (const cat of MENU) cat.groups.forEach((group, g) => {
  group.items = group.items.map(([kk, ru, price, extra = {}]) => {
    const list = Array.isArray(price) ? price : [[null, price]];
    const sizes = list.map(([size, p, sizeRu]) => {
      const id = [cat.id, g, kk, size || ""].join("|");
      const s = { id, price: p, size: size && { kk: size, ru: sizeRu || size } };
      DISHES.set(id, { ...s, kk, ru, place: group.kk ? group : cat });
      return s;
    });
    return { kk, ru, sizes, ...extra };
  });
});

let lang = store.get("aisha-lang", (navigator.language || "").startsWith("ru") ? "ru" : "kk");
if (!TEXT[lang]) lang = "kk";
let picked = {};
for (const [id, n] of Object.entries(store.get("aisha-list", {}))) if (DISHES.has(id) && n > 0) picked[id] = Math.min(99, n | 0);
let undo = null;

const other = () => (lang === "kk" ? "ru" : "kk");
const count = () => Object.values(picked).reduce((a, n) => a + n, 0);
const sum = () => Object.entries(picked).reduce((a, [id, n]) => a + n * DISHES.get(id).price, 0);
const fullName = d => d[lang] + (d.size ? `, ${d.size[lang]}` : "");

// «помидоры» -> «қызанақ», соңындағы «8 шт», «2» сақталады
function describe(d) {
  if (lang === "ru") return d;
  return d.split(", ").map(part => {
    const m = part.match(/^(.*?)( \d+( (шт|л|астау|порци[яи]))?)?$/);
    if (WORDS[part]) return WORDS[part];
    return (WORDS[m[1]] || m[1]) + (m[2] || "").replace("шт", "дана").replace("порции", "порция");
  }).join(", ");
}

const langSwitch = () => `<div class="lang" role="group" aria-label="${TEXT[lang].lang}"><button type="button" data-lang="kk" aria-pressed="${lang === "kk"}" aria-label="Қазақша">Қаз</button><button type="button" data-lang="ru" aria-pressed="${lang === "ru"}" aria-label="Русский">Рус</button></div>`;

const addButton = s => `<button type="button" class="add" data-add="${s.id}"><span></span></button>`;
const priceRow = (label, s) => `<div class="row">${label}<i></i><b>${money(s.price)}</b>${addButton(s)}</div>`;

function dish(it, pics) {
  const t = TEXT[lang], second = it[other()] !== it[lang] ? `<p lang="${other()}">${it[other()]}</p>` : "";
  const name = `<h3>${it[lang]}</h3>`;
  const single = it.sizes.length === 1, photoRow = single && pics;
  return `<li>${it.img ? `<img class="pic" src="img/${it.img}.webp" alt="" width="68" height="68" loading="lazy">` : pics ? '<span class="pic"></span>' : ""}<div class="dish">
    ${photoRow ? `<div class="row title">${name}</div>` + priceRow(second && `<span class="vol" lang="${other()}">${it[other()]}</span>`, it.sizes[0]) : single ? priceRow(name, it.sizes[0]) : `<div class="row title">${name}</div>`}${photoRow ? "" : second}
    ${it.d ? `<p>${describe(it.d)}</p>` : ""}${it.gift ? `<p>${t.gift}: ${describe(it.gift)}</p>` : ""}
    ${single ? "" : it.sizes.map(s => priceRow(`<span class="vol">${s.size[lang]}</span>`, s)).join("")}</div></li>`;
}

function home() {
  const t = TEXT[lang];
  return `<header class="top"><div class="ring"><div></div></div><img class="logo" src="img/logo.webp" alt="" width="264" height="264">${langSwitch()}<h1 class="sr">${t.cafe}</h1></header>
  <nav class="cats" aria-label="${t.cats}"><ul>${MENU.map(c => `<li><a href="#${c.id}">${c[lang]}</a></li>`).join("")}</ul></nav>
  <footer class="info"><h2>${t.contacts}</h2><p>${t.address}: ${CAFE.address}</p><p>${t.hours}: ${CAFE.hours}</p>
  <a href="https://wa.me/${CAFE.whatsapp}">WhatsApp ${CAFE.phoneText}</a> <a href="https://www.instagram.com/${CAFE.instagram}/">Instagram</a></footer>`;
}

function category(c) {
  const t = TEXT[lang], h1 = `<h1 tabindex="-1">${c[lang]}</h1>`;
  return `<div class="cat"><header class="top${c.hero ? "" : " short"}"><div class="ring"><div>${c.hero ? `<img class="photo" src="img/hero-${c.hero}.webp" alt="">` : ""}</div></div><a class="back" href="#">${t.menu}</a>${langSwitch()}${c.hero ? "" : h1}</header>
  ${c.hero ? h1 : ""}<nav class="tabs" aria-label="${t.cats}">${MENU.map(m => `<a href="#${m.id}"${m === c ? ' aria-current="page"' : ""}>${m[lang]}</a>`).join("")}</nav>
  ${c.groups.map(g => `<section>${g.kk ? `<h2>${g[lang]}</h2>` : ""}<ul class="items">${g.items.map(i => dish(i, g.items.some(x => x.img))).join("")}</ul></section>`).join("")}</div>`;
}

function render() {
  const c = MENU.find(m => "#" + m.id === location.hash);
  document.documentElement.lang = lang;
  document.title = (c ? c[lang] + " | " : "") + TEXT[lang].title;
  $("view").innerHTML = c ? category(c) : home();
  const tab = document.querySelector(".tabs [aria-current]");
  if (tab) tab.parentElement.scrollLeft = tab.offsetLeft - (tab.parentElement.clientWidth - tab.offsetWidth) / 2;
  refresh();
}

function refresh() {
  const t = TEXT[lang], n = count();
  for (const b of document.querySelectorAll(".add")) {
    const q = picked[b.dataset.add] || 0;
    b.classList.toggle("on", q > 0);
    b.firstElementChild.textContent = q || "+";
    b.setAttribute("aria-label", `${t.add}: ${fullName(DISHES.get(b.dataset.add))}${q ? ` (${q})` : ""}`);
  }
  $("bar").hidden = !n;
  $("barText").textContent = `${t.picked}: ${t.count(n)}`;
  $("barSum").textContent = money(sum());
  store.set("aisha-list", picked);
}

function sheet() {
  const t = TEXT[lang], ids = Object.keys(picked);
  const text = [t.hello, ...ids.map(id => { const d = DISHES.get(id); return `• ${fullName(d)} (${d.place[lang]}) × ${picked[id]} = ${money(d.price * picked[id])}`; }), `${t.total}: ${money(sum())}`].join("\n");
  $("sheet").innerHTML = `<div class="head"><h2 id="sheetTitle">${t.picked}</h2><button type="button" class="link" data-do="close">${t.close}</button></div>` + (ids.length ? `
  <ul class="pick">${ids.map(id => { const d = DISHES.get(id), name = fullName(d); return `<li><div><h3>${name}</h3><small>${d.place[lang]}, ${money(d.price)}</small></div><span class="qty"><button type="button" data-step="-1" data-id="${id}" aria-label="${t.less}: ${name}">−</button><output>${picked[id]}</output><button type="button" data-step="1" data-id="${id}" aria-label="${t.more}: ${name}">+</button></span></li>`; }).join("")}</ul>
  <p class="total">${t.total}<b>${money(sum())}</b></p><p class="note">${t.note}</p>
  <a class="send" href="https://wa.me/${CAFE.whatsapp}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${t.send}</a>
  <button type="button" class="link clear" data-do="clear">${t.clear}</button>`
  : `<p class="note">${undo ? t.cleared : t.empty}</p>${undo ? `<button type="button" class="link" data-do="undo">${t.undo}</button>` : ""}`);
}

function change(id, step) {
  const n = Math.min(99, (picked[id] || 0) + step);
  if (n > 0) picked[id] = n; else delete picked[id];
  undo = null;
  refresh();
  $("live").textContent = `${$("barText").textContent}, ${money(sum())}`;
}

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) { if (e.target === $("sheet")) $("sheet").close(); return; }
  if (b.dataset.lang) { lang = b.dataset.lang; store.set("aisha-lang", lang); const y = scrollY; render(); scrollTo(0, y); document.querySelector(`[data-lang=${lang}]`).focus({ preventScroll: true }); }
  else if (b.dataset.add) change(b.dataset.add, 1);
  else if (b.id === "bar") { undo = null; sheet(); $("sheet").showModal(); $("sheet").scrollTop = 0; }
  else if (b.dataset.step) {
    const { id, step } = b.dataset;
    change(id, +step); sheet();
    ([...$("sheet").querySelectorAll("[data-step]")].find(x => x.dataset.id === id && x.dataset.step === step) || $("sheet").querySelector("button")).focus();
  }
  else if (b.dataset.do === "close") $("sheet").close();
  else if (b.dataset.do === "clear") { undo = picked; picked = {}; refresh(); sheet(); $("sheet").querySelector("[data-do=undo]").focus(); }
  else if (b.dataset.do === "undo") { picked = undo; undo = null; refresh(); sheet(); $("sheet").querySelector("button").focus(); }
});

let homeY = 0, wasHome = true;
addEventListener("scroll", () => { if (wasHome) homeY = scrollY; }, { passive: true });
addEventListener("hashchange", () => {
  const y = homeY;
  wasHome = !MENU.some(m => "#" + m.id === location.hash);
  if ($("sheet").open) $("sheet").close();
  render();
  scrollTo(0, wasHome ? y : 0);
  document.querySelector(".cat h1")?.focus({ preventScroll: true });
});
wasHome = !MENU.some(m => "#" + m.id === location.hash);
render();
