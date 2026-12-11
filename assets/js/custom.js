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

document.addEventListener("DOMContentLoaded", () => {
  const section = document.getElementById("pazanga");

  if (!section) {
    return;
  }

  const skills = [
    { id: 1, pavadinimas: "C programavimas įterptinėms sistemoms", busena: "Planuojama", xp: 70 },
    { id: 2, pavadinimas: "Skaitmeninių signalų apdorojimas", busena: "Planuojama", xp: 70 },
    { id: 3, pavadinimas: "STM32 mikrovaldiklių programavimas", busena: "Mokomasi", xp: 60 },
    { id: 4, pavadinimas: "Spausdintinių plokščių projektavimas", busena: "Mokomasi", xp: 60 },
    { id: 5, pavadinimas: "MATLAB grafikų braižymas", busena: "Atlikta", xp: 60 },
    { id: 6, pavadinimas: "HTML pagrindai", busena: "Atlikta", xp: 40 },
    { id: 7, pavadinimas: "CSS stilių kūrimas", busena: "Atlikta", xp: 50 },
    { id: 8, pavadinimas: "GitHub Pages naudojimas", busena: "Atlikta", xp: 30 }
  ];

  const columns = {
    Planuojama: {
      cards: document.getElementById("planned-skills"),
      count: document.getElementById("planned-count")
    },
    Mokomasi: {
      cards: document.getElementById("learning-skills"),
      count: document.getElementById("learning-count")
    },
    Atlikta: {
      cards: document.getElementById("completed-skills-list"),
      count: document.getElementById("completed-count")
    }
  };

  const statuses = Object.keys(columns);
const storageKey = "cv-skill-states-v1";

function saveSkills() {
  try {
    const states = skills.map((skill) => ({
      id: skill.id,
      busena: skill.busena
    }));

    localStorage.setItem(storageKey, JSON.stringify(states));
  } catch (error) {
    console.warn("Nepavyko išsaugoti įgūdžių būsenų.", error);
  }
}

function loadSkills() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");

    if (!Array.isArray(saved)) {
      return;
    }

    for (const skill of skills) {
      const savedSkill = saved.find((item) =>
        item && item.id === skill.id && statuses.includes(item.busena)
      );

      if (savedSkill) {
        skill.busena = savedSkill.busena;
      }
    }
  } catch (error) {
    console.warn("Nepavyko atkurti įgūdžių būsenų.", error);
  }
}
  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function formatPercent(value) {
    return String(Math.round(value * 10) / 10).replace(".", ",") + " %";
  }

  function calculateXP() {
    return skills.reduce((sum, skill) => {
      return sum + (skill.busena === "Atlikta" ? skill.xp : 0);
    }, 0);
  }

  function getLevelInfo(xp) {
    if (xp >= 300) {
      return {
        level: 4,
        rank: "Profesionalas",
        start: 300,
        next: null
      };
    }

    if (xp >= 150) {
      return {
        level: 3,
        rank: "Specialistas",
        start: 150,
        next: 300
      };
    }

    if (xp >= 50) {
      return {
        level: 2,
        rank: "Praktikantas",
        start: 50,
        next: 150
      };
    }

    return {
      level: 1,
      rank: "Pradedantysis",
      start: 0,
      next: 50
    };
  }

  function renderSkills() {
    for (const [status, column] of Object.entries(columns)) {
      column.cards.replaceChildren();

      column.count.textContent = skills.filter(
        (skill) => skill.busena === status
      ).length;
    }

    for (const skill of skills) {
      const card = document.createElement("article");
      card.className = "kanban-card";

      const title = document.createElement("h4");
      title.textContent = skill.pavadinimas;

      const label = document.createElement("label");
      label.className = "kanban-status-label";
      label.htmlFor = "skill-status-" + skill.id;
      label.textContent = "Būsena";

      const select = document.createElement("select");
      select.id = label.htmlFor;
      select.className = "kanban-status-select";

      for (const status of statuses) {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        select.appendChild(option);
      }

      select.value = skill.busena;

      select.addEventListener("change", () => {
        changeSkillStatus(skill.id, select.value);

        document.getElementById(select.id).focus({
          preventScroll: true
        });
      });

      const xp = document.createElement("strong");
      xp.className = "kanban-xp";
      xp.textContent = skill.xp + " XP";

      card.append(title, label, select, xp);
      columns[skill.busena].cards.appendChild(card);
    }
  }

  function updateInformation() {
    const xp = calculateXP();
    const info = getLevelInfo(xp);

    const completed = skills.filter(
      (skill) => skill.busena === "Atlikta"
    ).length;

    const completedPercent = skills.length
      ? completed / skills.length * 100
      : 0;

    const progress = info.next === null
      ? 100
      : (xp - info.start) / (info.next - info.start) * 100;

    setText("total-xp", xp + " XP");
    setText("current-level", info.level);
    setText("current-rank", info.rank);
    setText("total-skills", skills.length);
    setText("completed-skills", completed);
    setText("completed-percent", formatPercent(completedPercent));

    setText(
      "available-xp",
      skills.reduce((sum, skill) => sum + skill.xp, 0) + " XP"
    );

    setText("xp-progress-percent", formatPercent(progress));

    document.getElementById("xp-progress-fill").style.width =
      progress + "%";

    document.getElementById("xp-progress-track").setAttribute(
      "aria-valuenow",
      String(Math.round(progress * 10) / 10)
    );

    if (info.next === null) {
      setText("xp-progress-title", "Pasiektas aukščiausias lygis");
      setText("xp-progress-note", "Pasiektas 4 lygis – Profesionalas.");
    } else {
      setText(
        "xp-progress-title",
        "Progresas iki " + (info.level + 1) + " lygio"
      );

      setText(
        "xp-progress-note",
        "Šiame lygyje: " + (xp - info.start) + " / " +
        (info.next - info.start) + " XP. Iki " + (info.level + 1) +
        " lygio liko " + (info.next - xp) + " XP."
      );
    }
  }

  function changeSkillStatus(id, newStatus) {
    const skill = skills.find((item) => item.id === id);

    if (!skill || !statuses.includes(newStatus)) {
      return;
    }

    skill.busena = newStatus;
    saveSkills();

    renderSkills();
    updateInformation();
  }
  loadSkills();
  renderSkills();
  updateInformation();
});