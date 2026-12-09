import http from "node:http";

const PORT = Number(process.env.MOCK_API_PORT ?? 8010);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="#E7E5E4"/><circle cx="200" cy="140" r="64" fill="#57534E"/><circle cx="176" cy="128" r="8" fill="#FAFAF9"/><circle cx="224" cy="128" r="8" fill="#FAFAF9"/><path d="M180 165 Q200 185 220 165" stroke="#FAFAF9" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;

const ONGS = {
  "patas-do-vale": {
    slug: "patas-do-vale",
    nome: "Patas do Vale",
    cor: "#0F766E",
    logo_url: null,
    email_privacidade: "privacidade@patas-do-vale.example",
    aviso_versao: "2026-12-08",
    pix: {
      chave: "11222333000181",
      copia_e_cola:
        "00020126360014br.gov.bcb.pix0114112223330001815204000053039865802BR5913Patas do Vale6006BRASIL62070503***63048AE1",
    },
  },
  "lar-dos-bigodes": {
    slug: "lar-dos-bigodes",
    nome: "Lar dos Bigodes",
    cor: "#B45309",
    logo_url: null,
    email_privacidade: "privacidade@lar-dos-bigodes.example",
    aviso_versao: "2026-12-08",
    pix: {
      chave: "99888777000166",
      copia_e_cola:
        "00020126360014br.gov.bcb.pix0114998887770001665204000053039865802BR5915Lar dos Bigodes6006BRASIL62070503***63044E5F",
    },
  },
  "ong-clara": {
    slug: "ong-clara",
    nome: "Abrigo Sol Nascente",
    cor: "#F59E0B",
    logo_url: null,
    email_privacidade: "privacidade@sol-nascente.example",
    aviso_versao: "2026-12-08",
    pix: null,
  },
  "ong-vazia": {
    slug: "ong-vazia",
    nome: "Abrigo Sem Animais",
    cor: "#0F766E",
    logo_url: null,
    email_privacidade: null,
    aviso_versao: "2026-12-08",
    pix: null,
  },
};

const ANIMALS = {
  "patas-do-vale": [
    {
      id: "01m9c8vcew0eq46m232nz5pzcp",
      nome: "Mel",
      especie: "cao",
      sexo: "macho",
      porte: "pequeno",
      idade_aproximada: "1 ano(s)",
      historia: "Mel é um animal fictício desta demonstração. Gosta de colo e de brincar.",
      status: "disponivel",
      fotos: [
        { id: "foto-mel-1", url: `${BASE_URL}/media/mel-1.svg` },
        { id: "foto-mel-2", url: `${BASE_URL}/media/mel-2.svg` },
      ],
    },
    {
      id: "01m9c8vcg4b8s470e4fb25955j",
      nome: "Thor",
      especie: "gato",
      sexo: "femea",
      porte: "medio",
      idade_aproximada: "2 ano(s)",
      historia: "Thor está finalizando cuidados veterinários e adora cochilar ao sol.",
      status: "tratamento",
      fotos: [],
    },
    {
      id: "01m9c8vcgwpyg12pjaavxdgq23",
      nome: "Nina",
      especie: "cao",
      sexo: "femea",
      porte: "grande",
      idade_aproximada: "3 ano(s)",
      historia: "Nina é calma, sociável e vacinada.",
      status: "disponivel",
      fotos: [{ id: "foto-nina-1", url: `${BASE_URL}/media/nina-1.svg` }],
    },
  ],
  "lar-dos-bigodes": [
    {
      id: "01m9c8vd6kx9366zjct77svqrq",
      nome: "Frida",
      especie: "cao",
      sexo: "macho",
      porte: "pequeno",
      idade_aproximada: "1 ano(s)",
      historia: "Frida é um animal fictício desta demonstração. Gosta de colo e de brincar.",
      status: "disponivel",
      fotos: [{ id: "foto-frida-1", url: `${BASE_URL}/media/frida-1.svg` }],
    },
    {
      id: "01m9c8vd7hafk4psz385eft1tv",
      nome: "Chico",
      especie: "gato",
      sexo: "femea",
      porte: "medio",
      idade_aproximada: "2 ano(s)",
      historia: "Chico adora janelas ensolaradas e carinho.",
      status: "disponivel",
      fotos: [{ id: "foto-chico-1", url: `${BASE_URL}/media/chico-1.svg` }],
    },
  ],
  "ong-clara": [
    {
      id: "01m9c8ve000000000000000001",
      nome: "Bento",
      especie: "cao",
      sexo: "macho",
      porte: "medio",
      idade_aproximada: "2 anos",
      historia: "Bento gosta de passeios tranquilos.",
      status: "disponivel",
      fotos: [{ id: "foto-bento-1", url: `${BASE_URL}/media/bento-1.svg` }],
    },
  ],
  "ong-vazia": [],
};

const CAMPAIGNS = {
  "patas-do-vale": [
    {
      id: "01m9c8vckh9hp6h8832bnpk8rv",
      titulo: "Ração do mês",
      descricao: "Campanha fictícia para compra de ração de cães e gatos resgatados.",
      meta_centavos: 200000,
      arrecadado_centavos: 75000,
      ativa: true,
    },
    {
      id: "01m9c8vckh9hp6h8832bnpk8rw",
      titulo: "Castração solidária",
      descricao: "Meta alcançada com apoio da comunidade.",
      meta_centavos: 120000,
      arrecadado_centavos: 135000,
      ativa: true,
    },
  ],
  "lar-dos-bigodes": [
    {
      id: "01m9c8vdagpzbg2vrc7h07s1rg",
      titulo: "Ração do mês",
      descricao: "Campanha fictícia.",
      meta_centavos: 200000,
      arrecadado_centavos: 75000,
      ativa: true,
    },
  ],
  "ong-clara": [],
  "ong-vazia": [],
};

function sendJson(res, status, payload, contentType = "application/json") {
  res.writeHead(status, {
    "Content-Type": contentType,
    "Access-Control-Allow-Origin": "http://localhost:3001",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Accept",
    Vary: "Origin",
  });
  res.end(JSON.stringify(payload));
}

function sendProblem(res, status, title, extra = {}) {
  sendJson(res, status, { title, status, ...extra }, "application/problem+json");
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? "/", BASE_URL);
  const { pathname, searchParams } = url;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "http://localhost:3001",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
      Vary: "Origin",
    });
    res.end();
    return;
  }

  if (pathname === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname.startsWith("/media/")) {
    res.writeHead(200, {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    });
    res.end(SAMPLE_SVG);
    return;
  }

  const ongMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)$/);
  if (req.method === "GET" && ongMatch) {
    const slug = decodeURIComponent(ongMatch[1]);
    const ong = ONGS[slug];
    if (!ong) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }
    sendJson(res, 200, { data: ong });
    return;
  }

  const animalsMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)\/animals$/);
  if (req.method === "GET" && animalsMatch) {
    const slug = decodeURIComponent(animalsMatch[1]);
    const list = ANIMALS[slug];
    if (!list) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }
    const cursor = searchParams.get("cursor");
    if (slug === "patas-do-vale") {
      if (!cursor) {
        sendJson(res, 200, { data: list.slice(0, 2), next_cursor: "page-2" });
        return;
      }
      if (cursor === "page-2") {
        sendJson(res, 200, { data: list.slice(2), next_cursor: null });
        return;
      }
    }
    sendJson(res, 200, { data: list, next_cursor: null });
    return;
  }

  const animalDetailMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)\/animals\/([^/]+)$/);
  if (req.method === "GET" && animalDetailMatch) {
    const slug = decodeURIComponent(animalDetailMatch[1]);
    const id = decodeURIComponent(animalDetailMatch[2]);
    const list = ANIMALS[slug];
    const animal = list?.find((item) => item.id === id);
    if (!animal) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }
    sendJson(res, 200, { data: animal });
    return;
  }

  const interestMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)\/animals\/([^/]+)\/interest$/);
  if (req.method === "POST" && interestMatch) {
    const slug = decodeURIComponent(interestMatch[1]);
    const id = decodeURIComponent(interestMatch[2]);
    const list = ANIMALS[slug];
    const animal = list?.find((item) => item.id === id);
    if (!animal) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }

    let rawBody = "";
    req.on("data", (chunk) => {
      rawBody += chunk;
    });
    req.on("end", () => {
      let body;
      try {
        body = JSON.parse(rawBody || "{}");
      } catch {
        sendProblem(res, 422, "JSON inválido.");
        return;
      }

      if (body.nome === "RATE_LIMIT") {
        sendProblem(res, 429, "Muitas tentativas.");
        return;
      }
      if (body.nome === "INVALID_PHONE") {
        sendProblem(res, 422, "Dados inválidos.", {
          errors: { telefone: ["Informe um telefone válido com DDD."] },
        });
        return;
      }
      if (!body.nome || !body.telefone || body.maior_de_idade !== true || !body.aviso_versao) {
        sendProblem(res, 422, "Dados inválidos.", {
          errors: { nome: ["Preencha todos os campos obrigatórios."] },
        });
        return;
      }

      const phone = slug === "lar-dos-bigodes" ? "5541999990002" : "5541999990001";
      sendJson(res, 201, {
        data: {
          whatsapp_url: `https://wa.me/${phone}?text=${encodeURIComponent(`Olá! Tenho interesse em adotar ${animal.nome}.`)}`,
        },
      });
    });
    return;
  }

  const campaignsMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)\/campaigns$/);
  if (req.method === "GET" && campaignsMatch) {
    const slug = decodeURIComponent(campaignsMatch[1]);
    const list = CAMPAIGNS[slug];
    if (!list) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }
    sendJson(res, 200, { data: list });
    return;
  }

  sendProblem(res, 404, "Rota não encontrada.");
});

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`Mock API listening on ${BASE_URL}\n`);
});
