import homeView from "./views/home.html?raw";
import refreesView from "./views/refrees.html?raw";
import hirekView from "./views/hirek.html?raw";
import contactView from "./views/contact.html?raw";
import nyomtatvanyokView from "./views/nyomtatvanyok.html?raw";

const views = {
  home: homeView,
  refrees: refreesView,
  hirek: hirekView,
  contact: contactView,
  nyomtatvanyok: nyomtatvanyokView,
};

document.addEventListener("DOMContentLoaded", () => {
  navigateTo("home");

  const navLinks = document.querySelectorAll("nav a[data-view]");
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      // ha a képre kattintottunk akkor is mukodik
      const target = e.target.closest("[data-view]");
      if (target) {
        const viewName = target.getAttribute("data-view");
        navigateTo(viewName);
      }
    });
  });
});

function navigateTo(viewName) {
  const appContainer = document.getElementById("app");
  appContainer.classList.remove("visible");

  // Aktív menüpont színezésének frissítése a felső sávban
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    if (link.getAttribute("data-view") === viewName) {
      // Aktív státusz (pl. sötétebb piros háttér + fehér szöveg)
      link.classList.add("bg-red-950", "text-white");
      link.classList.remove("text-red-200");
    } else {
      // Inaktív státusz
      link.classList.remove("bg-red-950", "text-white");
      link.classList.add("text-red-200");
    }
  });

  setTimeout(() => {
    appContainer.innerHTML = views[viewName] || views["home"];

    if (viewName === "refrees") {
      initRefereePage();
    }

    appContainer.classList.add("visible");
  }, 200);
}

function initRefereePage() {
  initLocalStorageMock();
  loadRefereesToTable();

  const form = document.getElementById("refereeForm");
  const cancelBtn = document.getElementById("cancelBtn");
  const radios = document.querySelectorAll('input[name="category"]');
  const subWrapper = document.getElementById("subCategoryWrapper");
  const subSelect = document.getElementById("subCategorySelect");
  const subLabel = document.getElementById("subCategoryLabel");

  if (!form) return;

  function updateSubCategoryOptions(selectedCategory, savedValue = "") {
    subSelect.innerHTML = "";
    if (selectedCategory === "FIFA") {
      subWrapper.classList.add("hidden");
    } else if (selectedCategory === "Nemzeti") {
      subWrapper.classList.remove("hidden");
      subLabel.textContent = "Nemzeti szintek:";
      const options = ["Nemzeti I", "Nemzeti II", "Nemzeti III"];
      options.forEach((opt) => {
        const el = document.createElement("option");
        el.value = opt;
        el.textContent = opt;
        if (opt === savedValue) el.selected = true;
        subSelect.appendChild(el);
      });
    } else if (selectedCategory === "Megyei") {
      subWrapper.classList.remove("hidden");
      subLabel.textContent = "Válassz megyét:";
      const options = ["Megye 1", "Megye 2", "Megye 3", "Megye 4"];
      options.forEach((opt) => {
        const el = document.createElement("option");
        el.value = opt;
        el.textContent = opt;
        if (opt === savedValue) el.selected = true;
        subSelect.appendChild(el);
      });
    }
  }

  radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      updateSubCategoryOptions(e.target.value);
    });
  });

  const checkedRadio = document.querySelector('input[name="category"]:checked');
  if (checkedRadio) {
    updateSubCategoryOptions(checkedRadio.value);
  }

  cancelBtn.addEventListener("click", () => {
    form.reset();
    document.getElementById("editIndex").value = "-1";
    document.getElementById("saveBtn").textContent = "Játékvezető Mentése";
    document.getElementById("formTitle").textContent =
      "Új játékvezető felvétele";
    cancelBtn.classList.add("hidden");
    updateSubCategoryOptions("FIFA");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("refName");
    const phoneInput = document.getElementById("refPhone");
    const dateInput = document.getElementById("refDate");
    const colorInput = document.getElementById("refColor");
    const activeCheckbox = document.getElementById("activeCheck");
    const selectedRadio = document.querySelector(
      'input[name="category"]:checked',
    );
    const selectedCarRadio = document.querySelector(
      'input[name="hasCar"]:checked',
    );
    const editIndexInput = document.getElementById("editIndex");

    let isValid = true;
    const nameError = document.getElementById("nameError");
    const phoneError = document.getElementById("phoneError");
    const dateError = document.getElementById("dateError");

    if (nameInput.value.trim() === "") {
      nameInput.classList.add("border-red-600", "bg-red-50");
      nameError.textContent = "A név megadása kötelező!";
      isValid = false;
    } else {
      nameInput.classList.remove("border-red-600", "bg-red-50");
      nameError.textContent = "";
    }

    const phoneVal = phoneInput.value.trim();
    if (!phoneVal.startsWith("06") && !phoneVal.startsWith("+36")) {
      phoneInput.classList.add("border-red-600", "bg-red-50");
      phoneError.textContent =
        "A telefonszámnak 06-tal vagy +36-tal kell kezdődnie!";
      isValid = false;
    } else {
      phoneInput.classList.remove("border-red-600", "bg-red-50");
      phoneError.textContent = "";
    }

    if (dateInput.value === "") {
      dateInput.classList.add("border-red-600", "bg-red-50");
      dateError.textContent = "A dátum kiválasztása kötelező!";
      isValid = false;
    } else {
      dateInput.classList.remove("border-red-600", "bg-red-50");
      dateError.textContent = "";
    }

    if (!isValid) return;

    const categoryVal = selectedRadio ? selectedRadio.value : "FIFA";
    const subCategoryVal = categoryVal === "FIFA" ? "-" : subSelect.value;
    const hasCarVal = selectedCarRadio ? selectedCarRadio.value : "Nem";

    const refereeData = {
      name: nameInput.value.trim(),
      phone: phoneVal,
      category: categoryVal,
      subCategory: subCategoryVal,
      hasCar: hasCarVal,
      active: activeCheckbox.checked ? "Aktív" : "Inaktív",
      date: dateInput.value,
      color: colorInput.value,
    };

    const editIndex = parseInt(editIndexInput.value);
    const storedData = JSON.parse(localStorage.getItem("referees")) || [];

    if (editIndex === -1) {
      storedData.push(refereeData);
      alert("Játékvezető sikeresen elmentve!");
    } else {
      storedData[editIndex] = refereeData;
      alert("Játékvezető adatai sikeresen módosítva!");
      editIndexInput.value = "-1";
      document.getElementById("saveBtn").textContent = "Játékvezető Mentése";
      document.getElementById("formTitle").textContent =
        "Új játékvezető felvétele";
      cancelBtn.classList.add("hidden");
    }

    localStorage.setItem("referees", JSON.stringify(storedData));
    form.reset();
    updateSubCategoryOptions("FIFA");
    loadRefereesToTable();
  });
}
//mocked date
function initLocalStorageMock() {
  if (!localStorage.getItem("referees")) {
    const initialData = [
      {
        name: "Kovács István",
        phone: "+36301112233",
        category: "FIFA",
        subCategory: "-",
        hasCar: "Igen",
        active: "Aktív",
        date: "2024-05-12",
        color: "#991b1b",
      },
      {
        name: "Nagy Anna",
        phone: "06209998877",
        category: "Megyei",
        subCategory: "Megye 2",
        hasCar: "Nem",
        active: "Aktív",
        date: "2025-01-10",
        color: "#7f1d1d",
      },
    ];
    localStorage.setItem("referees", JSON.stringify(initialData));
  }
}

window.editReferee = function (index) {
  const storedData = JSON.parse(localStorage.getItem("referees")) || [];
  const ref = storedData[index];
  if (!ref) return;

  document.getElementById("refName").value = ref.name;
  document.getElementById("refPhone").value = ref.phone || "";
  document.getElementById("refDate").value = ref.date;
  document.getElementById("refColor").value = ref.color;
  document.getElementById("activeCheck").checked = ref.active === "Aktív";

  const radios = document.querySelectorAll('input[name="category"]');
  radios.forEach((r) => {
    if (r.value === ref.category) {
      r.checked = true;
      r.dispatchEvent(new Event("change"));
    }
  });

  const carRadios = document.querySelectorAll('input[name="hasCar"]');
  carRadios.forEach((r) => {
    if (r.value === ref.hasCar) r.checked = true;
  });

  if (ref.subCategory && ref.subCategory !== "-") {
    setTimeout(() => {
      const subSelect = document.getElementById("subCategorySelect");
      if (subSelect) subSelect.value = ref.subCategory;
    }, 10);
  }

  document.getElementById("editIndex").value = index;
  document.getElementById("formTitle").textContent = "Játékvezető Módosítása";
  document.getElementById("saveBtn").textContent = "Módosítás Mentése";
  document.getElementById("cancelBtn").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteReferee = function (index) {
  if (confirm("Biztosan törölni szeretnéd ezt a játékvezetőt?")) {
    const storedData = JSON.parse(localStorage.getItem("referees")) || [];
    storedData.splice(index, 1);
    localStorage.setItem("referees", JSON.stringify(storedData));
    loadRefereesToTable();
  }
};

function loadRefereesToTable() {
  const tableBody = document.getElementById("tableBody");
  if (!tableBody) return;

  const storedData = JSON.parse(localStorage.getItem("referees")) || [];
  tableBody.innerHTML = "";

  storedData.forEach((ref, index) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-red-50/30";

    tr.innerHTML = `
            <td class="border border-slate-300 p-3 font-semibold">${escapeHtml(ref.name)}</td>
            <td class="border border-slate-300 p-3">${escapeHtml(ref.phone || "-")}</td>
            <td class="border border-slate-300 p-3">${escapeHtml(ref.category)}</td>
            <td class="border border-slate-300 p-3">${escapeHtml(ref.subCategory || "-")}</td>
            <td class="border border-slate-300 p-3">${escapeHtml(ref.hasCar || "Nem")}</td>
            <td class="border border-slate-300 p-3">
                <span class="px-2.5 py-1 rounded-full text-xs font-semibold ${ref.active === "Aktív" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}">
                    ${ref.active}
                </span>
            </td>
            <td class="border border-slate-300 p-3">${escapeHtml(ref.date)}</td>
            <td class="border border-slate-300 p-3">
                <div style="background-color: ${ref.color};" class="w-6 h-6 rounded-full border border-slate-300 shadow-sm"></div>
            </td>
            <td class="border border-slate-300 p-3 space-x-2">
                <button onclick="window.editReferee(${index})" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors">Szerkesztés</button>
                <button onclick="window.deleteReferee(${index})" class="bg-red-700 hover:bg-red-800 text-white px-2.5 py-1 rounded text-xs font-semibold cursor-pointer transition-colors">Törlés</button>
            </td>
        `;

    tableBody.appendChild(tr);
  });
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.toString().replace(/[&<>"']/g, function (m) {
    return map[m];
  });
}
