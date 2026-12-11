// Perfume Profit Shelf
// Calculates profit per bottle and margin from cost and selling price.
// Money is handled in centavos (whole numbers) so decimals never add up wrong.

// Each input, with its allowed range
const FIELDS = [
  { id: "cost",  name: "Cost per bottle", min: 1, max: 10000 },
  { id: "price", name: "Selling price",   min: 1, max: 20000 }
];

// Page elements
const form = document.getElementById("calc-form");
const resetButton = document.getElementById("reset");
const themeToggle = document.getElementById("theme-toggle");
const errorBox = document.getElementById("error");
const resultBox = document.getElementById("result");
const headline = document.getElementById("headline");
const message = document.getElementById("message");
const details = document.getElementById("details");

// ---------- Helper functions ----------

function toCents(pesos) {
  return Math.round(pesos * 100);
}

function formatPeso(cents) {
  return "₱" + (cents / 100).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// ---------- Formula functions ----------

// Profit on one bottle = selling price - cost
function getProfitPerBottle(priceCents, costCents) {
  return priceCents - costCents;
}

// Margin = profit / selling price x 100
function getMargin(profitCents, priceCents) {
  return (profitCents / priceCents) * 100;
}

// Conditionals: describe the margin in plain words
function describeMargin(margin) {
  if (margin >= 50) {
    return "Excellent margin. More than half of each sale is profit.";
  } else if (margin >= 30) {
    return "Healthy margin. Each sale keeps a good share as profit.";
  } else if (margin >= 15) {
    return "Thin margin. A small price increase would help.";
  } else {
    return "Very thin margin. A few slow sales could erase your profit.";
  }
}

// ---------- Input checking ----------

// Returns { values } when all inputs are good, or { error } with a message
function readInputs() {
  const values = {};

  for (const field of FIELDS) {
    const text = document.getElementById(field.id).value.trim();

    if (text === "") {
      return { error: "Enter the " + field.name.toLowerCase() + ".", id: field.id };
    }

    const number = Number(text);

    if (!Number.isFinite(number)) {
      return { error: field.name + " must be a number.", id: field.id };
    }

    if (number < field.min || number > field.max) {
      return {
        error: field.name + " must be between " + formatPeso(toCents(field.min)) +
               " and " + formatPeso(toCents(field.max)) + ".",
        id: field.id
      };
    }

    values[field.id] = number;
  }

  return { values: values };
}

// ---------- Showing results ----------

function showProblem(title, text) {
  headline.textContent = title;
  message.textContent = text;
  message.className = "message bad";
  details.hidden = true;
  resultBox.hidden = false;
}

function showResult(values) {
  const costCents = toCents(values.cost);
  const priceCents = toCents(values.price);
  const profitCents = getProfitPerBottle(priceCents, costCents);

  if (profitCents < 0) {
    showProblem(
      "You're losing money.",
      "Your selling price is lower than your cost per bottle."
    );
    return;
  }

  const margin = getMargin(profitCents, priceCents);

  headline.textContent = profitCents === 0 ? "No profit per bottle" : "Your profit per bottle";
  message.textContent = profitCents === 0
    ? "Your selling price is the same as your cost."
    : describeMargin(margin);
  message.className = "message";

  document.getElementById("out-profit").textContent = formatPeso(profitCents);
  document.getElementById("out-margin").textContent = margin.toFixed(1) + "%";

  details.hidden = false;
  resultBox.hidden = false;
}

// ---------- Buttons ----------

function updateProfit() {
  errorBox.hidden = true;

  const costInput = document.getElementById("cost");
  const priceInput = document.getElementById("price");
  if (costInput.value.trim() === "" || priceInput.value.trim() === "") {
    resultBox.hidden = true;
    return;
  }

  const checked = readInputs();

  if (checked.error) {
    errorBox.textContent = checked.error;
    errorBox.hidden = false;
    resultBox.hidden = true;
    return;
  }

  showResult(checked.values);
}

function handleReset() {
  form.reset();
  errorBox.hidden = true;
  resultBox.hidden = true;
  document.getElementById("cost").focus();
}

form.addEventListener("input", updateProfit);

resetButton.addEventListener("click", handleReset);

themeToggle.addEventListener("click", function () {
  const isDark = document.documentElement.dataset.theme !== "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", "Switch to " + (isDark ? "light" : "dark") + " mode");
  themeToggle.setAttribute("aria-pressed", String(isDark));
});
