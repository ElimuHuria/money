// My Money – simple personal income/expense tracker (TZS)
const $ = s => document.querySelector(s);
const CUR = "TZS";
const KEY = "mymoney.v1";

const fmt = n =>
  (n < 0 ? "−" : "") + CUR + " " + Math.abs(Math.round(n)).toLocaleString("en-US");

// ---- storage ----
let data = [];
try { data = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { data = []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

// ---- dates ----
const today = new Date();
const ym = d => d.slice(0, 7);
let cur = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0");
$("#dt").value = today.toISOString().slice(0, 10);
const label = m => new Date(m + "-01T00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const short = m => new Date(m + "-01T00:00").toLocaleDateString("en-GB", { month: "short" });

// ---- calculations ----
const sums = m => {
  let i = 0, x = 0;
  data.filter(e => ym(e.d) === m).forEach(e => (e.t === "i" ? (i += e.a) : (x += e.a)));
  return { i, x, b: i - x };
};
const allMonths = () => [...new Set([cur, ...data.map(e => ym(e.d))])].sort().reverse();

function shift(n) {
  const [y, m] = cur.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  cur = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  render();
}

const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- render ----
function render() {
  $("#mlabel").textContent = label(cur);
  const s = sums(cur);
  $("#si").textContent = fmt(s.i);
  $("#sx").textContent = fmt(s.x);
  $("#sb").textContent = fmt(s.b);
  $("#sb").className = s.b >= 0 ? "in" : "ex";

  const list = data.filter(e => ym(e.d) === cur).sort((a, b) => b.d.localeCompare(a.d));
  $("#list").innerHTML = list.length
    ? list.map(e => `<div class="item"><div>${esc(e.n)}<small>${e.d}</small></div>
        <div class="r"><span class="${e.t === "i" ? "in" : "ex"}">${e.t === "i" ? "+" : "−"}${fmt(e.a)}</span>
        <button class="del" data-id="${e.id}" aria-label="Delete">×</button></div></div>`).join("")
    : `<div class="empty">No entries this month yet.</div>`;
  report();
}

function report() {
  const months = allMonths();
  $("#rows").innerHTML = months.map(m => {
    const s = sums(m);
    return `<tr><td>${label(m)}</td><td class="in">${fmt(s.i)}</td><td class="ex">${fmt(s.x)}</td><td>${fmt(s.b)}</td></tr>`;
  }).join("");

  const last = months.slice(0, 6).reverse(), W = 600, H = 220, P = 28;
  const mx = Math.max(1, ...last.flatMap(m => [sums(m).i, sums(m).x])) * 1.1;
  const bw = (W - P * 2) / last.length;
  $("#chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Income and expenses by month">${
    last.map((m, k) => {
      const s = sums(m), x0 = P + k * bw, h = v => v / mx * (H - P * 2);
      return `<rect x="${x0 + bw * .14}" y="${H - P - h(s.i)}" width="${bw * .32}" height="${h(s.i)}" rx="4" fill="var(--good)"/>
              <rect x="${x0 + bw * .5}" y="${H - P - h(s.x)}" width="${bw * .32}" height="${h(s.x)}" rx="4" fill="var(--bad)"/>
              <text x="${x0 + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--muted)">${short(m)}</text>`;
    }).join("")
  }<line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" stroke="var(--line)"/></svg>`;
}

// ---- downloads ----
const q = v => '"' + String(v).replace(/"/g, '""') + '"';
function download(name, text) {
  const blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }); // BOM so Excel reads it right
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#dlReport").onclick = () => {
  const rows = [["Month", "Income (TZS)", "Expenses (TZS)", "Balance (TZS)"]];
  allMonths().slice().reverse().forEach(m => { const s = sums(m); rows.push([m, s.i, s.x, s.b]); });
  download("monthly-report.csv", rows.map(r => r.map(q).join(",")).join("\n"));
};
$("#dlEntries").onclick = () => {
  const rows = [["Date", "Type", "Note", "Amount (TZS)"]];
  [...data].sort((a, b) => a.d.localeCompare(b.d))
    .forEach(e => rows.push([e.d, e.t === "i" ? "Income" : "Expense", e.n, e.a]));
  download("all-entries.csv", rows.map(r => r.map(q).join(",")).join("\n"));
};
$("#print").onclick = () => window.print();

// ---- events ----
$("#f").onsubmit = e => {
  e.preventDefault();
  const a = parseFloat($("#amt").value);
  if (!(a > 0)) return;
  data.push({ id: Date.now(), t: document.querySelector("input[name=t]:checked").value, a, d: $("#dt").value, n: $("#note").value.trim() });
  save();
  cur = ym($("#dt").value);
  $("#amt").value = ""; $("#note").value = "";
  render();
};
$("#list").onclick = e => {
  const b = e.target.closest(".del");
  if (!b) return;
  data = data.filter(x => String(x.id) !== b.dataset.id);
  save(); render();
};
$("#prev").onclick = () => shift(-1);
$("#next").onclick = () => shift(1);
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
  $("#entries").classList.toggle("hide", b.dataset.t !== "entries");
  $("#report").classList.toggle("hide", b.dataset.t !== "report");
});
$("#theme").onclick = () => {
  const r = document.documentElement;
  const dark = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
  r.dataset.theme = dark ? "light" : "dark";
};

render();

// ---- offline / installable app ----
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
