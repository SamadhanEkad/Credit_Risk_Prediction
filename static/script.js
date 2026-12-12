// Leave empty when this page is served by the same FastAPI app (recommended).
// If the frontend is hosted elsewhere, put the API URL here, e.g. "https://my-api.onrender.com"
const API_URL = "";

const $ = (s) => document.querySelector(s);
const form = $("#form");
const steps = [...document.querySelectorAll(".step")];
const tabs = [...document.querySelectorAll("#tabs button")];
const RING = 578;
let cur = 0;

const money = (n) => (n > 0 ? "$" + Math.round(n).toLocaleString("en-US") : "—");
const num = (n) => form[n].value;

/* ---------- block mouse-wheel changing number fields ---------- */
form.querySelectorAll("input[type=number]").forEach((i) =>
  i.addEventListener("wheel", (e) => i.blur(), { passive: true })
);

/* ---------- live summary on the left ---------- */
function setText(el, text) {
  if (el.textContent === text) return;
  el.textContent = text;
  el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
}
function liveSummary() {
  const inc = parseFloat(num("person_income")), amt = parseFloat(num("loan_amnt"));
  setText($("#sIncome"), money(inc));
  setText($("#sLoan"), money(amt));
  setText($("#sPurpose"), form.loan_intent.selectedOptions[0].text);
  setText($("#sGrade"), num("loan_grade"));
  const bar = $("#rBar");
  if (inc > 0 && amt > 0) {
    const r = amt / inc;
    form.loan_percent_income.value = r.toFixed(2);
    setText($("#sRatio"), r.toFixed(2) + "× income");
    bar.style.width = Math.min(r / 0.6, 1) * 100 + "%";
    bar.className = r < 0.2 ? "" : r < 0.35 ? "mid" : "high";
  } else {
    form.loan_percent_income.value = "0";
    setText($("#sRatio"), "—");
    bar.style.width = "0";
  }
}
form.addEventListener("input", liveSummary);
form.addEventListener("change", liveSummary);

/* ---------- grade chips + default toggle ---------- */
"ABCDEFG".split("").forEach((g) => {
  const b = document.createElement("button");
  b.type = "button"; b.textContent = g;
  b.className = g === "B" ? "on" : "";
  b.onclick = () => {
    form.loan_grade.value = g;
    document.querySelectorAll("#grades button").forEach((x) => x.classList.toggle("on", x === b));
    liveSummary();
  };
  $("#grades").appendChild(b);
});
document.querySelectorAll("#opts button").forEach((b) => {
  b.onclick = () => {
    form.cb_person_default_on_file.value = b.dataset.v;
    document.querySelectorAll("#opts button").forEach((x) => x.classList.toggle("on", x === b));
  };
});

/* ---------- stepper ---------- */
function validate(i) {
  let ok = true;
  steps[i].querySelectorAll("input[required]").forEach((el) => {
    el.classList.remove("bad");
    if (el.value === "" || Number(el.value) < Number(el.min || -Infinity)) {
      void el.offsetWidth; el.classList.add("bad"); ok = false;
    }
  });
  if (i === 1 && !(parseFloat(num("person_income")) > 0)) ok = false;
  $("#error").hidden = ok;
  if (!ok) $("#error").textContent = "Fill in the highlighted fields with valid numbers to continue.";
  return ok;
}
function go(i) {
  form.style.setProperty("--dx", i > cur ? "30px" : "-30px");
  cur = i;
  steps.forEach((s, k) => s.classList.toggle("on", k === i));
  tabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.classList.toggle("done", k < i); });
  $("#back").disabled = i === 0;
  $("#next").querySelector("span").textContent = i === steps.length - 1 ? "Check risk" : "Continue";
  $("#error").hidden = true;
}
$("#back").onclick = () => cur > 0 && go(cur - 1);
tabs.forEach((t, k) => (t.onclick = () => {
  if (k <= cur) go(k);
  else { for (let j = cur; j < k; j++) if (!validate(j)) return; go(k); }
}));
$("#next").onclick = () => {
  if (!validate(cur)) return;
  cur < steps.length - 1 ? go(cur + 1) : submit();
};
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); $("#next").click(); }
});

/* ---------- server status ---------- */
const status = $("#status");
function setStatus(cls, text) { status.className = "pill " + cls; status.querySelector("b").textContent = text; }
(async () => {
  try { const r = await fetch(API_URL + "/health"); if (!r.ok) throw 0; setStatus("ok", "Server ready"); }
  catch { setStatus("err", "Server unreachable"); }
})();

/* ---------- submit + analysis animation ---------- */
let scanId = 0, busy = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hideForm = (v) => ["#form", "#tabs", "#nav"].forEach((s) => ($(s).hidden = v));

function animateScan() {
  const id = ++scanId, lis = [...document.querySelectorAll("#tasks li")];
  lis.forEach((l) => (l.className = ""));
  $("#sbar").style.transitionDuration = "0s"; $("#sbar").style.width = "0";
  document.querySelectorAll("#form,#tabs,#nav").forEach((e) => e.classList.add("out"));
  $("#brand").classList.add("busy");
  return new Promise((res) => {
    setTimeout(() => {
      if (id !== scanId) return;
      hideForm(true); $("#scan").hidden = false;
      lis[0].className = "act";
      setTimeout(() => { $("#sbar").style.transitionDuration = "2.6s"; $("#sbar").style.width = "92%"; }, 30);
      lis.forEach((li, i) => i && setTimeout(() => {
        if (id !== scanId) return;
        lis[i - 1].className = "done"; li.className = "act";
      }, i * 650));
      setTimeout(res, 2700);
    }, 380);
  });
}
async function finishScan() {
  document.querySelectorAll("#tasks li").forEach((l) => (l.className = "done"));
  $("#sbar").style.transitionDuration = ".4s"; $("#sbar").style.width = "100%";
  await sleep(650);
}
function restoreForm() {
  scanId++;
  $("#scan").hidden = true; $("#result").hidden = true;
  hideForm(false);
  document.querySelectorAll(".out").forEach((e) => e.classList.remove("out"));
  $("#brand").className = "brand";
  $("#result").className = "result";
}

async function submit() {
  if (busy) return;
  const payload = {
    person_age: parseInt(num("person_age")),
    person_income: parseFloat(num("person_income")),
    person_home_ownership: num("person_home_ownership"),
    person_emp_length: parseFloat(num("person_emp_length")),
    loan_intent: num("loan_intent"),
    loan_grade: num("loan_grade"),
    loan_amnt: parseFloat(num("loan_amnt")),
    loan_int_rate: parseFloat(num("loan_int_rate")),
    loan_percent_income: parseFloat(num("loan_percent_income")),
    cb_person_default_on_file: num("cb_person_default_on_file"),
    cb_person_cred_hist_length: parseInt(num("cb_person_cred_hist_length")),
  };
  busy = true;
  try {
    const [res] = await Promise.all([
      fetch(API_URL + "/predict", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
      animateScan(),
    ]);
    if (!res.ok) throw new Error("Server returned " + res.status);
    const d = await res.json();
    await finishScan();
    $("#scan").hidden = true;
    setStatus("ok", "Server ready");
    showResult(d.default_probablity ?? d.default_probability, d.Result, d.threshold, payload);
  } catch (x) {
    restoreForm();
    $("#error").textContent = "Could not get a prediction (" + x.message + "). The server may be waking up; try again in a few seconds.";
    $("#error").hidden = false;
    setStatus("err", "Request failed");
  } finally { busy = false; }
}

/* ---------- result ---------- */
function showResult(prob, label, thr, p) {
  const high = label === "High Risk";
  $("#form").hidden = $("#tabs").hidden = $("#nav").hidden = true;
  $("#result").hidden = false;
  $("#brand").className = "brand " + (high ? "risk" : "safe");
  $("#result").className = "result " + (high ? "risk" : "safe");

  const fill = $("#rfill");
  fill.classList.toggle("risk", high);
  fill.style.strokeDashoffset = RING;
  $("#thr").style.transform = "rotate(0deg)";
  requestAnimationFrame(() => requestAnimationFrame(() => {
    fill.style.strokeDashoffset = RING * (1 - Math.min(Math.max(prob, 0), 1));
    if (typeof thr === "number") $("#thr").style.transform = `rotate(${thr * 360}deg)`;
  }));

  const el = $("#pctNum"), target = prob * 100, t0 = performance.now();
  (function tick(t) {
    const k = Math.min((t - t0) / 1500, 1);
    el.textContent = (target * (1 - Math.pow(1 - k, 3))).toFixed(1);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);

  const b = $("#badge");
  b.className = "badge" + (high ? " risk" : "");
  const ic = high ? '<path d="M12 8v5m0 3.5v.01M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>' : '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>` + (high ? "High risk" : "Low risk");
  $("#note").textContent = (high
    ? "This loan is likely to default. Consider a smaller amount, a shorter term, or further review."
    : "This loan looks safe to approve based on the model's estimate.") +
    (typeof thr === "number" ? ` The model flags High Risk at ${(thr * 100).toFixed(1)}% or above (dark tick on the ring).` : "");

  const facts = [
    ["Loan vs income", p.loan_percent_income.toFixed(2) + "×"],
    ["Interest rate", p.loan_int_rate + "%"],
    ["Loan grade", p.loan_grade],
    ["Past default", p.cb_person_default_on_file === "Y" ? "Yes" : "No"],
  ];
  $("#facts").innerHTML = facts.map(([k, v], i) => `<div style="animation-delay:${0.5 + i * 0.08}s"><b>${v}</b>${k}</div>`).join("");
}
function leaveResult() { restoreForm(); }
$("#edit").onclick = () => { leaveResult(); go(0); };
$("#reset").onclick = () => { leaveResult(); form.reset(); form.loan_grade.value = "B"; form.cb_person_default_on_file.value = "N";
  document.querySelectorAll("#grades button").forEach((x, k) => x.classList.toggle("on", k === 1));
  document.querySelectorAll("#opts button").forEach((x, k) => x.classList.toggle("on", k === 0));
  liveSummary(); go(0); };
liveSummary();
