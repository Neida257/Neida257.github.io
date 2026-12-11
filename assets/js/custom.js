const forma = document.querySelector("#ld11-contact-form");
const rezultatas = document.querySelector("#ld11-rezultatas");
const siusti = forma.querySelector('button[type="submit"]');
const laukai = [...forma.querySelectorAll("input")];
const paliestiLaukai = new Set();

const vertinimoLaukai = ["dizainas", "navigacija", "turinys"];

const pavadinimai = {
  vardas: "Vardas",
  pavarde: "Pavardė",
  pastas: "El. paštas",
  telefonas: "Telefono numeris",
  adresas: "Adresas",
  dizainas: "Dizainas",
  navigacija: "Navigacija",
  turinys: "Turinys"
};

const klaiduElementai = new Map();

for (const laukas of laukai) {
  const klaida = document.createElement("small");
  klaida.id = `${laukas.id}-klaida`;
  klaida.className = "ld11-klaida";
  klaida.hidden = true;

  laukas.after(klaida);
  laukas.setAttribute("aria-describedby", klaida.id);
  klaiduElementai.set(laukas, klaida);
}

function formatuotiTelefona(laukas) {
  const ivestis = laukas.value.trim();
  let skaitmenys = ivestis.replace(/\D/g, "");

  // Priimamas ir įklijuotas visas numeris su šalies kodu.
  if (ivestis.startsWith("+370") || /^370\d{8,}$/.test(skaitmenys)) {
    skaitmenys = skaitmenys.slice(3);
  }

  skaitmenys = skaitmenys.slice(0, 8);

  if (skaitmenys.length === 0) {
    laukas.value = "";
    return;
  }

  const grupes = [skaitmenys.slice(0, 3), skaitmenys.slice(3)];
  laukas.value = `+370 ${grupes.filter(Boolean).join(" ")}`;
}

function tikrintiLauka(laukas) {
  const reiksme = laukas.value.trim();

  if (laukas.validity.badInput) {
    return "Įvesk sveiką skaičių nuo 1 iki 10.";
  }

  if (reiksme === "") {
    return "Šį lauką reikia užpildyti.";
  }

  if (["vardas", "pavarde"].includes(laukas.name) && !/^\p{L}+$/u.test(reiksme)) {
    return "Įvesk tik raides.";
  }

  if (laukas.name === "pastas" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reiksme)) {
    return "Įvesk tinkamą el. pašto adresą.";
  }

  if (laukas.name === "telefonas" && !/^\+370 6\d{2} \d{5}$/.test(reiksme)) {
    return "Įvesk 8 skaitmenis. Pirmas turi būti 6.";
  }

  if (vertinimoLaukai.includes(laukas.name)) {
    const balas = Number(reiksme);

    if (!Number.isInteger(balas) || balas < 1 || balas > 10) {
      return "Įvesk sveiką skaičių nuo 1 iki 10.";
    }
  }

  return "";
}

function atnaujintiForma() {
  let yraKlaidu = false;

  for (const laukas of laukai) {
    const klaidosTekstas = tikrintiLauka(laukas);
    const rodytiKlaida = paliestiLaukai.has(laukas) && klaidosTekstas !== "";
    const klaida = klaiduElementai.get(laukas);

    if (klaidosTekstas) {
      yraKlaidu = true;
    }

    klaida.textContent = rodytiKlaida ? klaidosTekstas : "";
    klaida.hidden = !rodytiKlaida;
    laukas.classList.toggle("ld11-netinkamas", rodytiKlaida);

    if (rodytiKlaida) {
      laukas.setAttribute("aria-invalid", "true");
    } else {
      laukas.removeAttribute("aria-invalid");
    }
  }

  siusti.disabled = yraKlaidu;
}

for (const laukas of laukai) {
  laukas.addEventListener("input", () => {
    if (laukas.name === "telefonas") {
      formatuotiTelefona(laukas);
    }

    paliestiLaukai.add(laukas);
    atnaujintiForma();
  });

  laukas.addEventListener("blur", () => {
    paliestiLaukai.add(laukas);
    atnaujintiForma();
  });
}

forma.addEventListener("submit", (ivykis) => {
  ivykis.preventDefault();

  for (const laukas of laukai) {
    paliestiLaukai.add(laukas);
  }

  atnaujintiForma();

  if (siusti.disabled) {
    return;
  }

  const duomenys = {};

  for (const laukas of laukai) {
    const reiksme = laukas.value.trim();
    duomenys[laukas.name] = vertinimoLaukai.includes(laukas.name)
      ? Number(reiksme)
      : reiksme;
  }

  console.log(duomenys);

  const vidurkis = (duomenys.dizainas + duomenys.navigacija + duomenys.turinys) / 3;
  const suformatuotasVidurkis = vidurkis.toLocaleString("lt-LT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  rezultatas.replaceChildren();

  const antraste = document.createElement("h3");
  antraste.textContent = "Formos duomenys";
  rezultatas.append(antraste);

  for (const [laukoVardas, reiksme] of Object.entries(duomenys)) {
    const eilute = document.createElement("p");
    eilute.textContent = `${pavadinimai[laukoVardas]}: ${reiksme}`;
    rezultatas.append(eilute);
  }

  const vidurkioEilute = document.createElement("strong");
  vidurkioEilute.textContent = `${duomenys.vardas} ${duomenys.pavarde}: ${suformatuotasVidurkis}`;
  rezultatas.append(vidurkioEilute);
  rezultatas.hidden = false;
});

forma.addEventListener("reset", (ivykis) => {
  ivykis.preventDefault();

  for (const laukas of laukai) {
    laukas.value = "";
  }

  paliestiLaukai.clear();
  rezultatas.replaceChildren();
  rezultatas.hidden = true;
  atnaujintiForma();
});

atnaujintiForma();