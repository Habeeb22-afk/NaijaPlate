const KEY = "295946ed-3ae2-4ecd-a364-69870d2b0645"; // free key from web3forms.com
const items = [["Jollof rice and chicken",4000],["Fried rice and chicken",4500],["Egusi and pounded yam",5000],["Efo riro and amala",4500],["Goat meat pepper soup",5000],["Beef suya",3000],["Chicken shawarma",3500],["Beef shawarma",3000],["Meat pie",1200],["Sausage roll",800],["Puff puff (6 pieces)",1000],["Chin chin pack",1500],["Small chops pack",3500],["Zobo",1000],["Chapman",2000]];
const $ = id => document.getElementById(id);
const naira = n => "₦" + n.toLocaleString();
const cart = items.map(() => 0);
const cats = ['Rice', 'Rice', 'Swallow', 'Swallow', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Snacks', 'Drinks', 'Drinks'];
const pics = ['assets/food1.jpg', 'assets/friedrice.jpg', 'assets/food3.jpg', 'assets/efo-riro.jpg', 'assets/peppersoup.jpg', 'assets/food4.jpg', 'assets/food6.jpg', 'assets/beef-shawarma.jpg', 'assets/meatpie.jpg', 'assets/food7.jpg', 'assets/food8.jpg', 'assets/chinchin.jpg', 'assets/food9.jpg', 'assets/food5.jpg', 'assets/chapman.jpg'];
const card = i => `<div class="item"><img src="${pics[i]}" alt="${items[i][0]}" loading="lazy" data-i="${i}" tabindex="0"><span>${items[i][0]}<br><b>${naira(items[i][1])}</b></span><button type="button" class="btn" data-i="${i}" data-d="1">Add to cart</button></div>`;
const groups = [...new Set(cats)];
$("chips").innerHTML = groups.map(g => `<button type="button" class="chip" data-g="${g}">${g}</button>`).join("");
$("list").innerHTML = groups.map(g => `<h3 id="g-${g}">${g}</h3><div class="menu">${items.map((x,i) => cats[i] === g ? card(i) : "").join("")}</div>`).join("");
$("popular").innerHTML = [0,2,5].map(card).join("");
$("chips").onclick = e => e.target.dataset.g && $("g-" + e.target.dataset.g).scrollIntoView();
// hide a photo that fails to load
document.addEventListener("error", e => { const m = e.target;
  if (m.tagName !== "IMG") return;
  if (m.getAttribute("src") === "logo.svg") m.hidden = true; else m.src = "logo.svg"; }, true);
const chosen = () => items.map(([n,p],i) => [n,p,cart[i]]).filter(x => x[2]);
const total = () => chosen().reduce((s,[,p,q]) => s + p*q, 0);
function draw() {
  $("lines").innerHTML = items.map(([n,p],i) => cart[i] ? `<div class="row"><span class="what"><img src="${pics[i]}" alt="${n}" data-i="${i}" tabindex="0">${n}<br>${naira(p*cart[i])}</span><span><button type="button" class="qty" data-i="${i}" data-d="-1" aria-label="Remove one ${n}">−</button> ${cart[i]} <button type="button" class="qty" data-i="${i}" data-d="1" aria-label="Add one ${n}">+</button></span></div>` : "").join("") || "Your cart is empty.";
  $("total").textContent = naira(total());
  const count = cart.reduce((a,b) => a+b, 0);
  $("count").textContent = count;
  $("bar").textContent = `View cart (${count}) · ${naira(total())}`;
}
document.querySelector("main").onclick = e => {
  const b = e.target.closest("[data-d]");
  if (!b) return;
  cart[b.dataset.i] += +b.dataset.d;
  draw();
};
const of = $("orderForm");
of.method_ = of.querySelector("select");
of.method_.onchange = () => {
  const a = of.querySelector("textarea"), pick = of.method_.value === "Pickup";
  a.hidden = pick; a.required = !pick;
};
async function send(form, subject, extra, done) {
  const status = form.querySelector("[role=status]"), button = form.querySelector("button");
  if (form === of) { // food orders go to WhatsApp; other forms use Web3Forms
    const info = {...Object.fromEntries(new FormData(form)), ...extra};
    location.href = "https://wa.me/2349153880092?text=" + encodeURIComponent(subject + "\n" + Object.entries(info).map(([k,v]) => k + ": " + v).join("\n"));
    status.textContent = "Press send in WhatsApp to finish.";
    return;
  }
  button.disabled = true; status.textContent = "Sending…";
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {"Content-Type":"application/json", Accept:"application/json"},
      body: JSON.stringify({access_key: KEY, subject, ...Object.fromEntries(new FormData(form)), ...extra})
    });
    const data = await res.json();
    if (!data.success) throw 0;
    form.reset();
    if (form === of) { cart.fill(0); draw(); of.method_.onchange(); }
    status.textContent = done;
  } catch {
    status.textContent = "Not sent. Please call or WhatsApp 09153880092.";
  }
  button.disabled = false;
}
of.onsubmit = e => {
  e.preventDefault();
  if (!chosen().length) return of.querySelector("[role=status]").textContent = "Choose at least one item.";
  send(of, "New NaijaPlate order", {order: chosen().map(([n,,q]) => `${q} x ${n}`).join(", "), total: naira(total())}, "Order received. We’ll call you to confirm.");
};
$("bookForm").onsubmit = e => {
  e.preventDefault();
  send(e.target, "New NaijaPlate booking", {}, "Request received. We’ll call you to confirm your table.");
};

$("contactForm").onsubmit = e => {
  e.preventDefault();
  send(e.target, "NaijaPlate message", {}, "Message sent. We’ll call you back.");
};

// show one page at a time
const pages = [...document.querySelectorAll(".page")];
function showPage() {
  const hash = location.hash.slice(1);
  const id = pages.some(p => p.id === hash) ? hash : "home";
  pages.forEach(p => p.hidden = p.id !== id);
  $("bar").hidden = id === "cart";
  document.querySelectorAll("nav div a").forEach(a => a.toggleAttribute("aria-current", a.hash === "#" + id));
  scrollTo({top: 0, behavior: "instant"});
}
addEventListener("hashchange", showPage);
showPage();

// click any food photo to see its details
const info = ["Smoky tomato rice served with chicken.","Colourful vegetable fried rice served with chicken.","Melon seed soup with soft pounded yam.","Rich spinach stew served with amala.","Hot, spicy goat meat broth.","Grilled beef coated in spicy suya pepper.","Chicken and fresh vegetables in a warm wrap.","Beef and fresh vegetables in a warm wrap.","Baked pastry with a savoury filling.","Flaky pastry rolled around sausage filling.","Six soft, golden fried dough balls.","Crunchy fried snack in a pack.","A mixed pack of bite-size snacks.","Chilled hibiscus drink.","A chilled fruity mocktail."];
const view = $("view");
function showPhoto(img) {
  const i = img.dataset.i;
  $("viewImg").src = img.getAttribute("src");
  $("viewImg").alt = img.alt;
  $("viewName").textContent = i ? items[i][0] : img.alt;
  $("viewText").textContent = i ? info[i] : "Nigerian food from NaijaPlate, Agric, Ikorodu.";
  $("viewPrice").textContent = i ? "Price: " + naira(items[i][1]) : "";
  $("viewAdd").hidden = $("viewCart").hidden = !i;
  $("viewAdd").dataset.i = i || "";
  $("viewAdd").textContent = "Add to cart";
  view.showModal();
}
const photos = document.querySelectorAll("header img, .wide");
photos.forEach(p => p.tabIndex = 0);
document.querySelector("main").addEventListener("click", e => e.target.tagName === "IMG" && showPhoto(e.target));
document.querySelector("main").addEventListener("keydown", e => e.key === "Enter" && e.target.tagName === "IMG" && showPhoto(e.target));
$("close").onclick = () => view.close();
view.onclick = e => e.target === view && view.close();
addEventListener("hashchange", () => view.close());

let timer;
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").classList.remove("show"), 1800);
}
$("viewAdd").onclick = e => {
  const i = e.target.dataset.i;
  cart[i]++;
  draw();
  e.target.textContent = `Added (${cart[i]} in cart)`;
};
document.querySelector("main").addEventListener("click", e => {
  const b = e.target.closest('[data-d="1"]');
  if (b) toast(items[b.dataset.i][0] + " added to cart");
});

// changing hero photo and dish name
const show = [0, 2, 5, 6, 10];
let at = 0;
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
  if ($("home").hidden || view.open) return;
  at = (at + 1) % show.length;
  const i = show[at], img = $("heroImg");
  img.style.opacity = 0;
  setTimeout(() => {
    img.src = pics[i]; img.alt = items[i][0]; img.dataset.i = i; img.hidden = false;
    $("word").textContent = items[i][0];
    img.style.opacity = 1;
  }, 500);
}, 4000);

// close the pop-up before going to the cart
document.querySelectorAll('a[href="#cart"]').forEach(a => a.onclick = e => {
  e.preventDefault();
  view.close();
  if (location.hash === "#cart") scrollTo({top: 0, behavior: "instant"});
  else location.hash = "cart";
});

// phone menu button
const nav = document.querySelector("nav");
function menu(open) {
  nav.classList.toggle("open", open);
  $("burger").setAttribute("aria-expanded", open);
}
$("burger").onclick = () => menu(!nav.classList.contains("open"));
addEventListener("click", e => (!nav.contains(e.target) || e.target.closest("a")) && menu(false));
addEventListener("keydown", e => e.key === "Escape" && menu(false));
addEventListener("hashchange", () => menu(false));

// keep category buttons just under the header, and highlight the current one
const fit = () => document.documentElement.style.setProperty("--navh", document.querySelector("nav").offsetHeight + "px");
function mark() {
  if ($("menu").hidden) return;
  const line = $("chips").getBoundingClientRect().bottom + 40;
  const passed = groups.filter(g => $("g-" + g).getBoundingClientRect().top <= line);
  const now = passed.pop() || groups[0];
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.g === now));
}
addEventListener("resize", fit);
addEventListener("load", fit);
addEventListener("scroll", mark, {passive: true});
addEventListener("hashchange", mark);
fit();
mark();
