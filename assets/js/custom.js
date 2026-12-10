document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const sendButton = document.getElementById("send-button");
  const results = document.getElementById("form-results");

  if (!form || !sendButton || !results) {
    return;
  }

  const fields = Array.from(form.querySelectorAll("input[required]"));

  function getValue(name) {
    return form.elements.namedItem(name).value.trim();
  }

  function updateButton() {
    const allFilled = fields.every((field) => field.value.trim() !== "");
    const valid = allFilled && form.checkValidity();

    sendButton.disabled = !valid;

    return valid;
  }

  form.addEventListener("input", updateButton);
  form.addEventListener("change", updateButton);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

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
      line.textContent = `${label}: ${duomenys[key]}`;
      results.appendChild(line);
    }

    const averageLine = document.createElement("p");
    averageLine.className = "form-average";
    averageLine.textContent =
      `${duomenys.vardas} ${duomenys.pavarde}: ${vidurkis.toFixed(2)}`;

    results.appendChild(averageLine);
    results.hidden = false;
  });

  updateButton();
});