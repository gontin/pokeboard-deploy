const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const pokeName = document.getElementById("pokeName");
const pokeSprite = document.getElementById("pokeSprite");
const pokeTypes = document.getElementById("pokeTypes");
const pokeWeight = document.getElementById("pokeWeight");
const pokeHeight = document.getElementById("pokeHeight");
const btnAddTime = document.getElementById("btnAddTime");
const listaTime = document.getElementById("listaTime");

let pokeAtual = null;
let chartInstancia = null;

const MOCKAPI = "https://6a17a1821878294b597baec7.mockapi.io/pokeboard/team";

function initChart() {
  const ctx = document.getElementById("statsChart").getContext("2d");

  chartInstancia = new Chart(ctx, {
    type: "radar",
    data: {
      labels: [
        "HP",
        "Ataque",
        "Defesa",
        "Atq Especial",
        "Def Especial",
        "Velocidade",
      ],
      datasets: [
        {
          label: "Status Base",
          data: [0, 0, 0, 0, 0, 0],
          backgroundColor: "rgba(238, 21, 21, 0.2)",
          borderColor: "rgba(238, 21, 21, 1)",
          borderWidth: 2,
          pointBackgroundColor: "#ffcb05",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { display: true },
          suggestedMin: 0,
          suggestedMax: 150,
        },
      },
    },
  });
}
initChart();

async function buscarPokemon() {
  const query = searchInput.value.trim();
  try {
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
    if (!resposta.ok) {
      throw new Error("Pokémon não encontrado!");
    }
    const dados = await resposta.json();
    pokeAtual = dados;
    pokeName.textContent = dados.name;
    pokeSprite.src = dados.sprites.front_default;
    pokeTypes.textContent = dados.types.map((t) => t.type.name).join(", ");
    pokeWeight.textContent = dados.weight / 10 + " kg";
    pokeHeight.textContent = dados.height / 10 + " m";
    console.log("qualquer merda");
    updateChart(dados.stats);
    btnAddTime.style.display = "block";
  } catch (e) {
    console.log(`${e}`);
    pokeName.textContent = `O Pokémon ${query} ainda não foi descoberto`;
    pokeSprite.src =
      "https://images-ext-1.discordapp.net/external/cpiEi8q-F1WESqsF-T0E0tdGM5qXWSTQYK1IEUamuzo/https/raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/poke-ball.png?format=webp&quality=lossless";
    pokeTypes.textContent = "---";
    pokeWeight.textContent = "---";
    pokeHeight.textContent = "---";
    btnAddTime.style.display = "none";
  }
}

searchButton.addEventListener("click", buscarPokemon);
searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") buscarPokemon();
});
function updateChart(stats) {
  const statsData = stats.map((stat) => stat.base_stat);
  chartInstancia.data.datasets[0].data = statsData;
  chartInstancia.update();
}

btnAddTime.addEventListener("click", async () => {
  if (!pokeAtual) return;

  const novoMembro = {
    name: pokeAtual.name,
    sprite: pokeAtual.sprites.front_default,
  };

  btnAddTime.textContent = "Capturando...";
  btnAddTime.disabled = true;

  await fetch(MOCKAPI, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novoMembro),
  });

  btnAddTime.textContent = "Capturar";
  btnAddTime.disabled = false;
  loadTeam();
});

async function loadTeam() {
  listaTime.innerHTML = "Carregando time...";

  try {
    const response = await fetch(MOCKAPI);
    const team = await response.json();

    listaTime.innerHTML = "";

    if (team.length === 0 || !Array.isArray(team)) {
      listaTime.innerHTML = "Seu time está vazio, Capture Pokémons";
      return;
    }

    team.forEach((p) => {
      const li = document.createElement("li");
      li.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
          <img src="${p.sprite}" width="50" alt="${p.name}">
          <strong style="text-transform: capitalize;">${p.name}</strong>
      </div>
      <div>
          <button onclick="editPokemon('${p.id}', '${p.name}')" style="background:#3498db; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer; margin-right: 5px;">Apelidar</button>
          <button onclick="deletePokemon('${p.id}')" style="background:#e74c3c; color:white; border:none; padding:5px 10px; border-radius:3px; cursor:pointer;">Soltar</button>
      </div>
      `;
      listaTime.appendChild(li);
    });
  } catch (e) {
    console.log(`${e}`);
    listaTime.innerHTML = "Erro ao carregar time do banco de dados";
  }
}
async function editPokemon(id, currentName) {
  const newName = prompt(`Digite o novo apelido para ${currentName}: `, currentName);
  if (!newName || newName === currentName) return;

  await fetch(`${MOCKAPI}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: newName }),
  });

  loadTeam();
}

async function deletePokemon(id) {
  if (!confirm("Tem certeza que deseja soltar esse Pokémon?")) return;

  await fetch(`${MOCKAPI}/${id}`, {
    method: "DELETE",
  });
  
  loadTeam();
}

loadTeam();
