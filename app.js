const API_URL = "https://gerenlib-backend.onrender.com/api/loans";

const form = document.getElementById("entry-form");
const entryId = document.getElementById("entry-id");
const tituloLivro = document.getElementById("tituloLivro");
const nomeLeitor = document.getElementById("nomeLeitor");
const dataDevolucao = document.getElementById("dataDevolucao");
const entriesList = document.getElementById("entries-list");
const message = document.getElementById("message");
const cancelEdit = document.getElementById("cancel-edit");
const formTitle = document.getElementById("form-title");
const reloadBtn = document.getElementById("reload-btn");

function showMessage(text) {
  message.textContent = text;
}

function clearForm() {
  form.reset();
  entryId.value = "";
  formTitle.textContent = "Registrar devolução de livros";
  cancelEdit.classList.add("hidden");
  dataDevolucao.value = new Date().toISOString().slice(0, 16);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

async function loadEntries() {
  try {
    entriesList.innerHTML =
      "<p>Carregando registros... (Pode demorar alguns segundos)</p>";
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(
        `O servidor retornou o erro: Status ${response.status} - ${response.statusText}`,
      );
    }
    const entries = await response.json();

    if (!entries.length) {
      entriesList.innerHTML = "<p>Nenhum registro encontrado.</p>";
      return;
    }

    entriesList.innerHTML = entries
      .map(
        (entry) => `
    <div class="entry-item">
      <h3>${entry.tituloLivro}</h3>
      <p><strong>Leitor:</strong> ${entry.nomeLeitor}</p>
      <p><strong>Devolução:</strong> ${formatDate(entry.dataDevolucao)}</p>
      <div class="entry-buttons">
        <button onclick="editEntry('${entry._id}')">Editar</button>
        <button onclick="deleteEntry('${entry._id}')">Excluir</button>
      </div>
    </div>
  `,
      )
      .join("");
  } catch (error) {
    entriesList.innerHTML = `<p style='color: red;'>Erro ao carregar dados: <strong>${error.message}</strong>. Verifique o console (F12) para ver detalhes de CORS ou timeout.</p>`;
    console.error("Erro na API:", error);
  }
}

async function saveEntry(data) {
  const id = entryId.value;
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? "PUT" : "POST";

  await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

window.editEntry = async function (id) {
  const response = await fetch(`${API_URL}/${id}`);
  const entry = await response.json();

  entryId.value = entry._id;
  tituloLivro.value = entry.tituloLivro;
  nomeLeitor.value = entry.nomeLeitor;
  dataDevolucao.value = new Date(entry.dataDevolucao)
    .toISOString()
    .slice(0, 16);

  formTitle.textContent = "Editar registro";
  cancelEdit.classList.remove("hidden");
  showMessage("Editando registro.");
};

window.deleteEntry = async function (id) {
  if (!confirm("Deseja excluir este registro?")) return;

  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  showMessage("Registro excluído.");
  loadEntries();
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const data = {
    tituloLivro: tituloLivro.value,
    nomeLeitor: nomeLeitor.value,
    dataDevolucao: new Date(dataDevolucao.value).toISOString(),
  };

  await saveEntry(data);
  showMessage(entryId.value ? "Registro atualizado." : "Registro criado.");
  clearForm();
  loadEntries();
});

cancelEdit.addEventListener("click", () => {
  clearForm();
  showMessage("Edição cancelada.");
});

reloadBtn.addEventListener("click", loadEntries);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("./service-worker.js");
      console.log("Service Worker registrado com sucesso.");
    } catch (error) {
      console.log("Erro ao registrar Service Worker:", error);
    }
  });
}

clearForm();
loadEntries();
