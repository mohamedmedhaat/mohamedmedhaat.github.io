// A link can carry the reader's name: ?to=Acme
const $ = id => document.getElementById(id), ask = new URLSearchParams(location.search), to = ask.get("to");
const only = ask.has("shop"); document.body.classList.toggle("only", only);      // ?shop = the faulty shop page alone, for testing tools
if (to) $("to").textContent = to.slice(0, 40);

// ---- the shop page with five faults ----
const page = $("page"), photo = $("photo"), strip = $("strip"), log = $("log"), finger = $("finger");
const TEAS = ["black", "mint", "karkade"], NAMES = { black: "black tea", mint: "mint tea", karkade: "karkade" }, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let broken = true, found = new Set(), run = 0;
const wait = ms => new Promise(r => setTimeout(r, ms)), drawn = () => new Promise(r => requestAnimationFrame(() => setTimeout(r))), ms = t => Math.max(1, Math.round(performance.now() - t)).toLocaleString("en");
function note(id, html) {
  if (only) return;
  if (broken ? found.has(id) : log.querySelector(`[data-id=${id}]`)) return;
  if (log.querySelector(".none")) log.textContent = "";
  const li = document.createElement("li"); li.dataset.id = id; li.className = broken ? "" : "good"; li.innerHTML = html; log.append(li);
  if (!broken) return;
  found.add(id); $("n").textContent = found.size;
  if (found.size === 5) $("end").hidden = false;
}
photo.onclick = async () => {
  const t = performance.now(), next = TEAS[(TEAS.indexOf(photo.dataset.tea) + 1) % 3];
  if (broken) while (performance.now() - t < 700);            // the fault: the whole page stands still
  photo.dataset.tea = next; await drawn();
  note("freeze", broken ? `<b>Freeze.</b> The next photo stopped the whole page for ${ms(t)} ms.` : `<b>Photo</b> changed in ${ms(t)} ms.`);
};
document.querySelectorAll(".opts button").forEach(b => b.onclick = async () => {
  const t = performance.now(), now = run;
  if (broken && b.id === "dead") { await wait(500); if (now === run) note("dead", "<b>Dead tap.</b> “Set of 12” looks like a button. You tapped it and nothing happened."); return; }
  document.querySelectorAll(".opts button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("price").textContent = b.dataset.p; await drawn();
  if (!broken && b.id === "dead") note("dead", `<b>Set of 12</b> answered in ${ms(t)} ms.`);
});
$("add").onclick = async () => {
  const t = performance.now(), now = run;
  if (broken) await wait(1200); if (now !== run) return;
  $("bag").textContent = +$("bag").textContent + +document.querySelector(".opts [aria-pressed=true]").dataset.q; await drawn();
  note("slow", broken ? `<b>Slow button.</b> The bag answered after ${ms(t)} ms with no sign that it heard you.` : `<b>Bag</b> answered in ${ms(t)} ms.`);
};
$("more").onclick = async () => {
  const open = $("more").getAttribute("aria-expanded") !== "true", now = run; $("more").setAttribute("aria-expanded", open); $("body").hidden = !open;
  if (!broken) return void note("jump", "<b>Details</b> opened and nothing else moved.");
  if (!strip.hidden) return; await wait(450); if (now !== run) return;
  const y = $("heart").getBoundingClientRect().top; strip.hidden = false;      // the fault: a late strip pushes everything down
  note("jump", `<b>Jump.</b> A late banner pushed the page down ${Math.round($("heart").getBoundingClientRect().top - y)} px while you were reading.`);
};
$("heart").onclick = async () => {
  $("heart").setAttribute("aria-pressed", $("heart").getAttribute("aria-pressed") !== "true");
  if (!broken) return void note("flash", "<b>Heart</b> filled. The page stayed still.");
  if (!calm) { page.classList.add("blank"); await wait(130); page.classList.remove("blank"); }
  note("flash", "<b>Flash.</b> Saving the glass turned the whole page white for a moment.");
};
function reset() {
  run++; found = new Set(); $("n").textContent = 0; $("end").hidden = true; $("bag").textContent = 0; $("price").textContent = 45; photo.dataset.tea = "black"; page.classList.remove("blank");
  strip.hidden = broken; $("body").hidden = true; $("more").setAttribute("aria-expanded", false); $("heart").setAttribute("aria-pressed", false);
  document.querySelectorAll(".opts button").forEach((x, i) => x.setAttribute("aria-pressed", !i));
  log.innerHTML = `<li class="none">${broken ? "Nothing yet. Start with the photo." : "Repaired. Tap the same things again."}</li>`;
  document.querySelector(".count").hidden = !broken;
}
$("fix").onclick = () => { broken = !broken; $("fix").textContent = broken ? "Repair the page" : "Put the faults back"; $("fix").setAttribute("aria-pressed", !broken); $("auto").textContent = broken ? "Find them for me" : "Tap it for me"; reset(); };
$("auto").onclick = async () => {
  reset(); const mine = run; $("auto").disabled = true; finger.hidden = false; finger.style.transform = "translate(143px,560px)"; await wait(60);
  for (const [id, after] of [["photo", 900], ["dead", 900], ["heart", 700], ["more", 1100], ["add", 1500]]) {
    if (mine !== run) break;
    const a = $(id).getBoundingClientRect(), p = $("phone").getBoundingClientRect(); finger.style.transform = `translate(${a.left - p.left + a.width / 2}px,${a.top - p.top + a.height / 2}px)`; await wait(520);
    if (mine !== run) break;
    finger.classList.add("down"); await wait(110); $(id).click(); await wait(90); finger.classList.remove("down"); await wait(after);
  }
  finger.hidden = true; $("auto").disabled = false;
};

// ---- a real Code 128 barcode ----
const W = "212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232".match(/.{6}/g);
const svg = $("barcode"), txt = "linkedin.com/in/mohamedmedhaat", codes = [104, ...[...txt].map(c => c.charCodeAt(0) - 32)];
codes.push(codes.reduce((s, c, i) => s + c * (i || 1)) % 103);
let x = 10, bars = ""; for (const w of [...codes.map(c => W[c]), "2331112"]) [...w].forEach((n, i) => { if (i % 2 === 0) bars += `<rect x="${x}" width="${n}" height="10"/>`; x += +n; });
svg.setAttribute("viewBox", `0 0 ${x + 10} 10`); svg.innerHTML = bars;
