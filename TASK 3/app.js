(function () {
  const exprEl = document.getElementById("expr");
  const valueEl = document.getElementById("value");

  // ---- Calculator state ----
  let current = "0"; // string currently shown on the main line
  let previous = null; // number stored from before the operator
  let operator = null; // '+', '−', '×', '÷'
  let overwrite = true; // next digit press should start a fresh number
  let isError = false;

  const MAX_DIGITS = 12;

  function formatNumber(numStr) {
    if (numStr === "Error") return numStr;
    const num = Number(numStr);
    if (!isFinite(num)) return "Error";

    // Trim to a sane number of significant digits, keep as string for trailing decimals
    let str = numStr;
    if (str.length > MAX_DIGITS && !str.includes(".")) {
      str = Number(str).toPrecision(MAX_DIGITS);
      str = String(Number(str));
    }
    return str;
  }

  function render() {
    if (isError) {
      valueEl.textContent = "Error";
      valueEl.classList.add("error");
      exprEl.textContent = "";
      return;
    }
    valueEl.classList.remove("error");
    valueEl.textContent = formatNumber(current);

    if (operator && previous !== null) {
      exprEl.textContent = `${trimTrailing(previous)} ${operator}`;
    } else {
      exprEl.textContent = "";
    }

    highlightOperator();
  }

  function trimTrailing(n) {
    // previous is stored as a number; show it cleanly
    return Number.isInteger(n) ? String(n) : String(n);
  }

  function highlightOperator() {
    document.querySelectorAll(".key-op").forEach((btn) => {
      btn.classList.toggle(
        "selected",
        operator === btn.dataset.op && overwrite,
      );
    });
  }

  function inputDigit(d) {
    if (isError) resetAll();
    if (overwrite) {
      current = d === "0" && current === "0" ? "0" : d;
      overwrite = false;
    } else {
      if (current.replace("-", "").replace(".", "").length >= MAX_DIGITS)
        return;
      current = current === "0" ? d : current + d;
    }
    render();
  }

  function inputDecimal() {
    if (isError) resetAll();
    if (overwrite) {
      current = "0.";
      overwrite = false;
    } else if (!current.includes(".")) {
      current += ".";
    }
    render();
  }

  function negate() {
    if (isError) return;
    if (current === "0") return;
    current = current.startsWith("-") ? current.slice(1) : "-" + current;
    render();
  }

  function percent() {
    if (isError) return;
    const num = Number(current) / 100;
    current = String(num);
    overwrite = true;
    render();
  }

  function clearAll() {
    resetAll();
    render();
  }

  function resetAll() {
    current = "0";
    previous = null;
    operator = null;
    overwrite = true;
    isError = false;
  }

  function compute(a, b, op) {
    switch (op) {
      case "+":
        return a + b;
      case "−":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        if (b === 0) return NaN;
        return a / b;
      default:
        return b;
    }
  }

  function chooseOperator(op) {
    if (isError) return;

    if (operator && !overwrite) {
      // chain: resolve the pending operation first
      const result = compute(previous, Number(current), operator);
      if (!isFinite(result)) {
        setError();
        return;
      }
      previous = result;
      current = String(result);
    } else {
      previous = Number(current);
    }
    operator = op;
    overwrite = true;
    render();
  }

  function equals() {
    if (isError) return;
    if (operator === null) return;

    const result = compute(previous, Number(current), operator);
    if (!isFinite(result)) {
      setError();
      return;
    }

    current = String(result);
    previous = null;
    operator = null;
    overwrite = true;
    render();
  }

  function setError() {
    isError = true;
    render();
  }

  // ---- Event wiring ----
  document.querySelectorAll("[data-num]").forEach((btn) => {
    btn.addEventListener("click", () => inputDigit(btn.dataset.num));
  });

  document.querySelectorAll("[data-op]").forEach((btn) => {
    btn.addEventListener("click", () => chooseOperator(btn.dataset.op));
  });

  document.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switch (btn.dataset.action) {
        case "clear":
          clearAll();
          break;
        case "negate":
          negate();
          break;
        case "percent":
          percent();
          break;
        case "decimal":
          inputDecimal();
          break;
        case "equals":
          equals();
          break;
      }
    });
  });

  // ---- Keyboard support ----
  const keyOpMap = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  window.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9") {
      inputDigit(e.key);
      return;
    }
    if (e.key === ".") {
      inputDecimal();
      return;
    }
    if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      equals();
      return;
    }
    if (e.key === "Backspace") {
      backspace();
      return;
    }
    if (e.key === "Escape") {
      clearAll();
      return;
    }
    if (keyOpMap[e.key]) {
      chooseOperator(keyOpMap[e.key]);
      return;
    }
    if (e.key === "%") {
      percent();
      return;
    }
  });

  function backspace() {
    if (isError) {
      resetAll();
      render();
      return;
    }
    if (overwrite) return;
    current = current.length > 1 ? current.slice(0, -1) : "0";
    if (current === "-") current = "0";
    if (current === "0") overwrite = true;
    render();
  }

  render();
})();
