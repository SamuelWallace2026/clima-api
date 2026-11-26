const URL_GEOCODIFICACAO = "https://geocoding-api.open-meteo.com/v1/search";
const URL_PREVISAO = "https://api.open-meteo.com/v1/forecast";

// Códigos de clima (WMO) usados pela API -> [descrição, ícone]
const CODIGOS_CLIMA = {
  0: ["Céu limpo", "☀️"],
  1: ["Predominantemente limpo", "🌤️"],
  2: ["Parcialmente nublado", "⛅"],
  3: ["Nublado", "☁️"],
  45: ["Neblina", "🌫️"],
  48: ["Neblina com geada", "🌫️"],
  51: ["Garoa fraca", "🌦️"],
  53: ["Garoa moderada", "🌦️"],
  55: ["Garoa intensa", "🌦️"],
  56: ["Garoa congelante", "🌦️"],
  57: ["Garoa congelante intensa", "🌦️"],
  61: ["Chuva fraca", "🌧️"],
  63: ["Chuva moderada", "🌧️"],
  65: ["Chuva forte", "🌧️"],
  66: ["Chuva congelante", "🌧️"],
  67: ["Chuva congelante forte", "🌧️"],
  71: ["Neve fraca", "❄️"],
  73: ["Neve moderada", "❄️"],
  75: ["Neve forte", "❄️"],
  77: ["Grãos de neve", "❄️"],
  80: ["Pancadas de chuva fracas", "🌦️"],
  81: ["Pancadas de chuva moderadas", "🌦️"],
  82: ["Pancadas de chuva fortes", "⛈️"],
  85: ["Pancadas de neve fracas", "🌨️"],
  86: ["Pancadas de neve fortes", "🌨️"],
  95: ["Trovoada", "⛈️"],
  96: ["Trovoada com granizo", "⛈️"],
  99: ["Trovoada com granizo forte", "⛈️"]
};

const form = document.getElementById("form-busca");
const campoCidade = document.getElementById("cidade");
const botaoBuscar = document.getElementById("botao-buscar");
const mensagem = document.getElementById("mensagem");
const resultado = document.getElementById("resultado");

function descreverClima(codigo) {
  return CODIGOS_CLIMA[codigo] || ["Condição não identificada", "🌡️"];
}

function mostrarMensagem(texto, ehErro) {
  mensagem.textContent = texto;
  mensagem.classList.toggle("erro", Boolean(ehErro));
  mensagem.hidden = false;
}

async function buscarCidade(nome) {
  const parametros = new URLSearchParams({
    name: nome,
    count: "1",
    language: "pt",
    format: "json"
  });
  const resposta = await fetch(`${URL_GEOCODIFICACAO}?${parametros}`);
  if (!resposta.ok) throw new Error("Não foi possível buscar a cidade.");
  const dados = await resposta.json();
  if (!dados.results || dados.results.length === 0) {
    throw new Error(`Cidade "${nome}" não encontrada. Confira o nome e tente de novo.`);
  }
  return dados.results[0];
}

async function buscarPrevisao(latitude, longitude) {
  const parametros = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "6"
  });
  const resposta = await fetch(`${URL_PREVISAO}?${parametros}`);
  if (!resposta.ok) throw new Error("Não foi possível obter a previsão do tempo.");
  return resposta.json();
}

function arredondar(numero) {
  return Math.round(numero);
}

function mostrarClimaAtual(cidade, atual) {
  const [descricao, icone] = descreverClima(atual.weather_code);
  const partesLocal = [cidade.name, cidade.admin1, cidade.country].filter(Boolean);

  document.getElementById("local").textContent = partesLocal.join(", ");
  document.getElementById("icone").textContent = icone;
  document.getElementById("temperatura").textContent = `${arredondar(atual.temperature_2m)}°C`;
  document.getElementById("descricao").textContent = descricao;
  document.getElementById("sensacao").textContent = `${arredondar(atual.apparent_temperature)}°C`;
  document.getElementById("umidade").textContent = `${atual.relative_humidity_2m}%`;
  document.getElementById("vento").textContent = `${arredondar(atual.wind_speed_10m)} km/h`;
  document.getElementById("chuva").textContent = `${atual.precipitation} mm`;
}

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

function mostrarPrevisao(diario) {
  const caixa = document.getElementById("previsao");
  caixa.replaceChildren();

  // índice 0 é hoje; mostramos os próximos 5 dias
  for (let i = 1; i < diario.time.length; i++) {
    const data = new Date(`${diario.time[i]}T12:00:00`);
    const textoData = data.toLocaleDateString("pt-BR", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit"
    });
    const [, icone] = descreverClima(diario.weather_code[i]);

    const cartao = document.createElement("div");
    cartao.className = "dia";
    cartao.append(
      criarElemento("div", "data", textoData),
      criarElemento("div", "emoji", icone),
      criarElemento("div", "max", `${arredondar(diario.temperature_2m_max[i])}°`),
      criarElemento("div", "min", `${arredondar(diario.temperature_2m_min[i])}°`)
    );
    caixa.appendChild(cartao);
  }
}

// ---------- Fundo animado (vídeo + chuva) ----------
// Coloque os vídeos na pasta "videos" com estes nomes. Se um arquivo não existir,
// o vídeo é escondido e o degradê do CSS continua como fundo.
const VIDEOS_FUNDO = {
  chuva: "videos/chuva.mp4",
  nublado: "videos/nublado.mp4",
  sol: "videos/sol.mp4",
  neve: "videos/neve.mp4"
};

const videoFundo = document.getElementById("video-fundo");
const canvasChuva = document.getElementById("chuva");
const contexto = canvasChuva.getContext("2d");
let gotas = [];
let animacaoChuva = null;

// Converte o código de clima da API em um tipo de fundo
function tipoDeFundo(codigo) {
  if (codigo === 0 || codigo === 1) return "sol";
  if (codigo === 2 || codigo === 3 || codigo === 45 || codigo === 48) return "nublado";
  if ((codigo >= 51 && codigo <= 67) || (codigo >= 80 && codigo <= 82) || codigo >= 95) return "chuva";
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return "neve";
  return "nublado";
}

function trocarVideo(tipo) {
  if (videoFundo.dataset.tipo === tipo) return;
  videoFundo.dataset.tipo = tipo;
  videoFundo.hidden = false;
  videoFundo.src = VIDEOS_FUNDO[tipo];
  videoFundo.muted = true;
  const promessa = videoFundo.play();
  if (promessa) {
    promessa.catch(() => { videoFundo.hidden = true; });
  }
}

videoFundo.addEventListener("error", () => {
  videoFundo.hidden = true;
});

function ajustarCanvas() {
  canvasChuva.width = window.innerWidth;
  canvasChuva.height = window.innerHeight;
}

function criarGotas() {
  gotas = [];
  for (let i = 0; i < 160; i++) {
    gotas.push({
      x: Math.random() * canvasChuva.width,
      y: Math.random() * canvasChuva.height,
      comprimento: 10 + Math.random() * 15,
      velocidade: 8 + Math.random() * 8
    });
  }
}

function desenharChuva() {
  contexto.clearRect(0, 0, canvasChuva.width, canvasChuva.height);
  contexto.strokeStyle = "rgba(174, 194, 224, 0.6)";
  contexto.lineWidth = 1.2;
  contexto.beginPath();
  for (const gota of gotas) {
    contexto.moveTo(gota.x, gota.y);
    contexto.lineTo(gota.x - 2, gota.y + gota.comprimento);
    gota.y += gota.velocidade;
    if (gota.y > canvasChuva.height) {
      gota.y = -gota.comprimento;
      gota.x = Math.random() * canvasChuva.width;
    }
  }
  contexto.stroke();
  animacaoChuva = requestAnimationFrame(desenharChuva);
}

function iniciarChuva() {
  if (animacaoChuva) return;
  // respeita quem pediu menos animações no sistema
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ajustarCanvas();
  criarGotas();
  desenharChuva();
}

function pararChuva() {
  if (animacaoChuva) cancelAnimationFrame(animacaoChuva);
  animacaoChuva = null;
  contexto.clearRect(0, 0, canvasChuva.width, canvasChuva.height);
}

window.addEventListener("resize", () => {
  if (animacaoChuva) {
    ajustarCanvas();
    criarGotas();
  }
});

function definirFundo(codigo) {
  const tipo = tipoDeFundo(codigo);
  trocarVideo(tipo);
  if (tipo === "chuva") {
    iniciarChuva();
  } else {
    pararChuva();
  }
}

async function consultar(nomeCidade) {
  const nome = nomeCidade.trim();
  if (!nome) return;

  botaoBuscar.disabled = true;
  resultado.hidden = true;
  mostrarMensagem("Buscando...", false);

  try {
    const cidade = await buscarCidade(nome);
    const previsao = await buscarPrevisao(cidade.latitude, cidade.longitude);

    mostrarClimaAtual(cidade, previsao.current);
    definirFundo(previsao.current.weather_code);
    mostrarPrevisao(previsao.daily);

    mensagem.hidden = true;
    resultado.hidden = false;
  } catch (erro) {
    mostrarMensagem(erro.message || "Ocorreu um erro. Tente novamente.", true);
  } finally {
    botaoBuscar.disabled = false;
  }
}

form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  consultar(campoCidade.value);
});

document.getElementById("atalhos").addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-cidade]");
  if (!botao) return;
  campoCidade.value = botao.dataset.cidade;
  consultar(botao.dataset.cidade);
});
