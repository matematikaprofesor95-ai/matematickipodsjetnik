let editingIndex = null;
let adminMode = false;

window.addEventListener("DOMContentLoaded", () => {
  const darkPref = localStorage.getItem("darkMode");
  if (darkPref === "true") document.body.classList.add("dark");

  document.getElementById("darkToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark"));
  });

  document.getElementById("adminBtn").addEventListener("click", adminLogin);
  document.getElementById("addCardBtn").addEventListener("click", saveCard);
  document.getElementById("cancelEditBtn").addEventListener("click", resetForm);

  document.getElementById("gradeFilter").addEventListener("change", applyFilters);
  document.getElementById("cardSearchInput").addEventListener("keyup", applyFilters);

  document.querySelector(".close-btn").addEventListener("click", closeModal);

  loadCards();
});

// Učitaj kartice
function loadCards() {
  const container = document.getElementById("cardContainer");
  container.innerHTML = "";

  const saved = JSON.parse(localStorage.getItem("customCards") || "[]");
  saved.forEach((card, i) => {
    const div = document.createElement("div");
    div.className = "card";
    div.dataset.pdf = card.pdfUrl;
    div.dataset.grade = card.grade;

    div.innerHTML = `
      <span class="grade-tag">${card.grade}. razred</span>
      <h3>${card.name}</h3>
      <p>Klikni za otvaranje PDF-a</p>
      ${adminMode ? `
        <div class="card-admin">
          <button class="edit-btn">✏️</button>
          <button class="delete-btn">🗑️</button>
        </div>` : ""}
    `;

    div.addEventListener("click", () => openModalWithContent(card.pdfUrl));

    if (adminMode) {
      div.querySelector(".edit-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        editCard(i);
      });
      div.querySelector(".delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        deleteCard(i);
      });
    }

    container.appendChild(div);
  });

  applyFilters();
}

// Filtriranje
function applyFilters() {
  const q = document.getElementById("cardSearchInput").value.toUpperCase();
  const grade = document.getElementById("gradeFilter").value;
  document.querySelectorAll(".card").forEach(card => {
    const name = card.querySelector("h3").innerText.toUpperCase();
    const matchName = name.includes(q);
    const matchGrade = grade === "all" || card.dataset.grade === grade;
    card.style.display = matchName && matchGrade ? "" : "none";
  });
}

// Admin login
function adminLogin() {
  const pass = prompt("Unesi admin šifru:");
  if (pass === "tajna123") {
    adminMode = true;
    document.getElementById("addCardForm").style.display = "block";
    loadCards();
    alert("Admin mod aktiviran ✅");
  } else {
    alert("Pogrešna šifra ❌");
  }
}

// Reset forme
function resetForm() {
  editingIndex = null;
  document.getElementById("newCardName").value = "";
  document.getElementById("newCardGrade").value = "";
  document.getElementById("newCardPdf").value = "";
  document.getElementById("formTitle").innerText = "➕ Dodaj novu lekciju (PDF)";
  document.getElementById("cancelEditBtn").style.display = "none";
}

// Sačuvaj ili izmijeni PDF lekciju
function saveCard() {
  const name = document.getElementById("newCardName").value.trim();
  const grade = document.getElementById("newCardGrade").value;
  const fileInput = document.getElementById("newCardPdf");
  const file = fileInput.files[0];

  if (!name || !grade || (!file && editingIndex === null)) {
    alert("Popuni naziv, razred i PDF!");
    return;
  }

  const saved = JSON.parse(localStorage.getItem("customCards") || "[]");

  if (editingIndex !== null) {
    const card = saved[editingIndex];
    card.name = name;
    card.grade = grade;
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        card.pdfUrl = e.target.result;
        localStorage.setItem("customCards", JSON.stringify(saved));
        resetForm();
        loadCards();
        alert("Izmjene sačuvane ✅");
      };
      reader.readAsDataURL(file);
      return;
    }
    localStorage.setItem("customCards", JSON.stringify(saved));
    resetForm();
    loadCards();
    alert("Izmjene sačuvane ✅");
  } else {
    const reader = new FileReader();
    reader.onload = e => {
      saved.push({ name, grade, pdfUrl: e.target.result });
      localStorage.setItem("customCards", JSON.stringify(saved));
      resetForm();
      loadCards();
      alert("Nova lekcija dodana ✅");
    };
    reader.readAsDataURL(file);
  }
}

// Uredi lekciju
function editCard(index) {
  const saved = JSON.parse(localStorage.getItem("customCards") || "[]");
  const card = saved[index];
  editingIndex = index;
  document.getElementById("newCardName").value = card.name;
  document.getElementById("newCardGrade").value = card.grade;
  document.getElementById("formTitle").innerText = "✏️ Uredi lekciju";
  document.getElementById("cancelEditBtn").style.display = "inline-block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Obriši lekciju
function deleteCard(index) {
  if (!confirm("Da li želiš obrisati ovu lekciju?")) return;
  const saved = JSON.parse(localStorage.getItem("customCards") || "[]");
  saved.splice(index, 1);
  localStorage.setItem("customCards", JSON.stringify(saved));
  loadCards();
  alert("Lekcija obrisana ✅");
}

// Modal prikaz PDF-a
function openModalWithContent(pdfUrl) {
  const modal = document.getElementById("modal");
  const modalText = document.getElementById("modalText");
  modalText.innerHTML = `<embed src="${pdfUrl}" type="application/pdf" />`;
  modal.style.display = "block";
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = document.getElementById("modal");
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "auto";
}
