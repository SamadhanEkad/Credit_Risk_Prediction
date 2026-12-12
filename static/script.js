// ⚠️ After deploying your API on Render, paste its URL here (no trailing slash).
const API_URL = "https://credit-risk-prediction-1-xw6h.onrender.com";

const $ = (s) => document.querySelector(s);
const form = $("#form");
const ARC = 251.3;

/* ---------- Grade chips ---------- */
const gradeInput = form.loan_grade;
"ABCDEFG".split("").forEach((g) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = g;
  b.setAttribute("role", "radio");
  b.className = g === gradeInput.value ? "on" : "";
  b.onclick = () => {
    gradeInput.value = g;
    document.querySelectorAll("#grades button").forEach((x) => x.classList.toggle("on", x === b));
  };
  $("#grades").appendChild(b);
});

/* ---------- Yes / No toggle ---------- */
const seg = $("#seg");
seg.querySelectorAll("button").forEach((b) => {
  b.onclick = () => {
    form.cb_person_default_on_file.value = b.dataset.v;
    seg.classList.toggle("yes", b.dataset.v === "Y");
    seg.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
  };
});

/* ---------- Auto-calculated loan % of income ---------- */
function updatePct() {
  const income = parseFloat(form.person_income.value);
  const loan = parseFloat(form.loan_amnt.value);
  form.loan_percent_income.value = income > 0 && loan > 0 ? (loan / income).toFixed(2) : "—";
}
form.person_income.addEventListener("input", updatePct);
form.loan_amnt.addEventListener("input", updatePct);

/* ---------- Server status (wakes up Render free tier) ---------- */
const status = $("#status");
function setStatus(cls, text) {
  status.className = "pill " + cls;
  status.querySelector("b").textContent = text;
}
async function ping() {
  try {
    const r = await fetch(API_URL + "/");
    if (!r.ok) throw 0;
    setStatus("ok", "Server ready");
  } catch {
    setStatus("err", "Server unreachable. Check API_URL in script.js");
  }
}
setStatus("wait", "Waking up server (can take ~30 s)…");
ping();

/* ---------- Result display ---------- */
function showResult(prob, label, threshold) {
  const p = Math.min(Math.max(prob, 0), 1);
  $("#arc").style.strokeDashoffset = ARC * (1 - p);
  $("#needle").style.transform = `rotate(${-90 + p * 180}deg)`;
  if (typeof threshold === "number") {
    $("#thr").style.transform = `rotate(${-90 + threshold * 180}deg)`;
    $("#thrNote").hidden = false;
    $("#thrNote").textContent = `Dashed mark: decision threshold at ${(threshold * 100).toFixed(1)}%`;
  }
  // count-up
  const el = $("#pctNum"), target = p * 100, t0 = performance.now();
  (function tick(t) {
    const k = Math.min((t - t0) / 1400, 1);
    el.textContent = (target * (1 - Math.pow(1 - k, 3))).toFixed(1);
    if (k < 1) requestAnimationFrame(tick);
  })(t0);

  const high = label === "High Risk";
  const badge = $("#badge");
  badge.className = "badge " + (high ? "high" : "low");
  badge.textContent = label;
  $("#note").textContent = high
    ? "This application is likely to default. Consider a smaller loan or a longer review."
    : "This application looks safe to approve based on the model's estimate.";
}

/* ---------- Submit ---------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#error");
  err.hidden = true;

  // validate
  let ok = true;
  form.querySelectorAll("input[required]").forEach((i) => {
    const bad = i.value === "" || Number(i.value) < Number(i.min || -Infinity);
    i.classList.remove("bad");
    if (bad) { void i.offsetWidth; i.classList.add("bad"); ok = false; }
  });
  if (!ok) {
    err.textContent = "Please fill in every highlighted field with a valid number.";
    err.hidden = false;
    return;
  }

  const f = new FormData(form);
  const payload = {
    person_age: parseInt(f.get("person_age")),
    person_income: parseFloat(f.get("person_income")),
    person_home_ownership: f.get("person_home_ownership"),
    person_emp_length: parseFloat(f.get("person_emp_length")),
    loan_intent: f.get("loan_intent"),
    loan_grade: f.get("loan_grade"),
    loan_amnt: parseFloat(f.get("loan_amnt")),
    loan_int_rate: parseFloat(f.get("loan_int_rate")),
    loan_percent_income: parseFloat(f.get("loan_percent_income")),
    cb_person_default_on_file: f.get("cb_person_default_on_file"),
    cb_person_cred_hist_length: parseInt(f.get("cb_person_cred_hist_length")),
  };

  const btn = $("#go");
  btn.disabled = true;
  btn.classList.add("loading");
  try {
    const res = await fetch(API_URL + "/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Server returned " + res.status);
    const d = await res.json();
    showResult(d.default_probablity ?? d.default_probability, d.Result, d.threshold);
    setStatus("ok", "Server ready");
    if (window.innerWidth <= 860) $("#result").scrollIntoView({ behavior: "smooth" });
  } catch (x) {
    err.textContent = "Could not get a prediction: " + x.message + ". The server may still be waking up; try again in a few seconds.";
    err.hidden = false;
    setStatus("err", "Request failed");
  } finally {
    btn.disabled = false;
    btn.classList.remove("loading");
  }
});
