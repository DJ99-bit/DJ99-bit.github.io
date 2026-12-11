document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const sendButton = document.getElementById("send-button");
  const clearButton = document.getElementById("clear-button");
  const results = document.getElementById("form-results");

  if (!form || !sendButton || !clearButton || !results) {
    return;
  }

  const fields = Array.from(form.querySelectorAll("input[required]"));
  const phone = form.elements.namedItem("telefonas");
  const touched = new Set();
  const errors = new Map();

  phone.inputMode = "numeric";
  phone.placeholder = "6xx xxxxx";

  fields.forEach((field) => {
    const error = document.createElement("p");
    error.id = field.id + "-error";
    error.className = "field-error";
    error.setAttribute("aria-live", "polite");
    error.hidden = true;

    field.setAttribute("aria-describedby", error.id);
    field.after(error);
    errors.set(field, error);
  });

  function getValue(name) {
    return form.elements.namedItem(name).value.trim().normalize("NFC");
  }

  function formatPhone() {
    const raw = phone.value;
    const caret = phone.selectionStart ?? raw.length;
    const digits = raw.replace(/\D/g, "");
    const hasPrefix = digits.startsWith("370");
    const local = (hasPrefix ? digits.slice(3) : digits).slice(0, 8);

    const digitsBefore = raw.slice(0, caret).replace(/\D/g, "").length;
    const targetDigits = digitsBefore + (hasPrefix ? 0 : 3);

    phone.value = local
      ? "+370 " + local.slice(0, 3) +
        (local.length > 3 ? " " + local.slice(3) : "")
      : "";

    if (document.activeElement === phone) {
      let position = 0;
      let count = 0;

      while (position < phone.value.length && count < targetDigits) {
        if (/\d/.test(phone.value[position])) {
          count++;
        }

        position++;
      }

      phone.setSelectionRange(position, position);
    }
  }

  function validateField(field) {
    const value = field.value.trim().normalize("NFC");
    let message = "";

    if (!value) {
      message = "Šis laukas privalomas.";
    } else if (field.name === "vardas" || field.name === "pavarde") {
      if (!/^\p{L}+$/u.test(field.value.normalize("NFC"))) {
        message = "Galima įvesti tik raides.";
      }
    } else if (field.name === "pastas") {
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
        field.validity.typeMismatch
      ) {
        message = "Įveskite tinkamą el. pašto adresą.";
      }
    } else if (field.name === "telefonas") {
      if (!/^\+370 6\d{2} \d{5}$/.test(value)) {
        message = "Įveskite 8 skaitmenis, pradedant 6: +370 6xx xxxxx.";
      }
    } else if (field.name.startsWith("vertinimas")) {
      const number = Number(value);

      if (!Number.isInteger(number) || number < 1 || number > 10) {
        message = "Įvertinimas turi būti sveikasis skaičius nuo 1 iki 10.";
      }
    }

    if (touched.has(field)) {
      const error = errors.get(field);

      error.textContent = message;
      error.hidden = message === "";

      field.classList.toggle("field-invalid", message !== "");
      field.setAttribute(
        "aria-invalid",
        message === "" ? "false" : "true"
      );
    }

    return message === "";
  }

  function updateButton() {
    const valid = fields
      .map((field) => validateField(field))
      .every(Boolean);

    sendButton.disabled = !valid;

    return valid;
  }

  fields.forEach((field) => {
    function handleInput() {
      if (field === phone) {
        formatPhone();
      }

      touched.add(field);
      updateButton();
    }

    field.addEventListener("input", handleInput);
    field.addEventListener("change", handleInput);

    field.addEventListener("blur", () => {
      touched.add(field);
      updateButton();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    formatPhone();
    fields.forEach((field) => touched.add(field));

    if (!updateButton()) {
      return;
    }

    const duomenys = {
      vardas: getValue("vardas"),
      pavarde: getValue("pavarde"),
      pastas: getValue("pastas"),
      telefonas: getValue("telefonas"),
      adresas: getValue("adresas"),
      vertinimas1: Number(getValue("vertinimas1")),
      vertinimas2: Number(getValue("vertinimas2")),
      vertinimas3: Number(getValue("vertinimas3"))
    };

    const vidurkis = (
      duomenys.vertinimas1 +
      duomenys.vertinimas2 +
      duomenys.vertinimas3
    ) / 3;

    console.log("Formos duomenys:", duomenys);

    results.replaceChildren();

    const labels = {
      vardas: "Vardas",
      pavarde: "Pavardė",
      pastas: "El. paštas",
      telefonas: "Telefono numeris",
      adresas: "Adresas",
      vertinimas1: "Dizaino įvertinimas",
      vertinimas2: "Turinio aiškumo įvertinimas",
      vertinimas3: "Naudojimosi patogumo įvertinimas"
    };

    for (const [key, label] of Object.entries(labels)) {
      const line = document.createElement("p");
      line.textContent = label + ": " + duomenys[key];
      results.appendChild(line);
    }

    const averageLine = document.createElement("p");
    averageLine.className = "form-average";
    averageLine.textContent =
      duomenys.vardas + " " + duomenys.pavarde +
      ": " + vidurkis.toFixed(2);

    results.appendChild(averageLine);
    results.hidden = false;
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    touched.clear();

    fields.forEach((field) => {
      field.value = "";
      field.classList.remove("field-invalid");
      field.removeAttribute("aria-invalid");

      const error = errors.get(field);
      error.textContent = "";
      error.hidden = true;
    });

    results.replaceChildren();
    results.hidden = true;
    sendButton.disabled = true;

    fields[0].focus();
  });

  formatPhone();
  updateButton();
});