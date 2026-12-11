import http from "node:http";

const PORT = Number(process.env.MOCK_API_PORT ?? 8010);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="#E7E5E4"/><circle cx="200" cy="140" r="64" fill="#57534E"/><circle cx="176" cy="128" r="8" fill="#FAFAF9"/><circle cx="224" cy="128" r="8" fill="#FAFAF9"/><path d="M180 165 Q200 185 220 165" stroke="#FAFAF9" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;

const ONGS = {
  "patas-do-vale": {
    slug: "patas-do-vale",
    name: "Patas do Vale",
    color: "#0F766E",
    logo_url: null,
    whatsapp: "5541999990001",
    privacy_email: "privacidade@patas-do-vale.example",
    privacy_notice_version: "2026-12-08",
    pix: {
      key: "11222333000181",
      payload:
        "00020126360014br.gov.bcb.pix0114112223330001815204000053039865802BR5913Patas do Vale6006BRASIL62070503***63048AE1",
    },
  },
  "lar-dos-bigodes": {
    slug: "lar-dos-bigodes",
    name: "Lar dos Bigodes",
    color: "#B45309",
    logo_url: null,
    whatsapp: "5541999990002",
    privacy_email: "privacidade@lar-dos-bigodes.example",
    privacy_notice_version: "2026-12-08",
    pix: {
      key: "99888777000166",
      payload:
        "00020126360014br.gov.bcb.pix0114998887770001665204000053039865802BR5915Lar dos Bigodes6006BRASIL62070503***63044E5F",
    },
  },
  // tem Pix, mas /campaigns responde 500 (UC023 E1)
  "campanhas-fora": {
    slug: "campanhas-fora",
    name: "Abrigo Campanhas Fora",
    color: "#0F766E",
    logo_url: null,
    whatsapp: null,
    privacy_email: null,
    privacy_notice_version: "2026-12-08",
    pix: {
      key: "11222333000181",
      payload:
        "00020126360014br.gov.bcb.pix0114112223330001815204000053039865802BR5913Patas do Vale6006BRASIL62070503***63048AE1",
    },
  },
  "ong-clara": {
    slug: "ong-clara",
    name: "Abrigo Sol Nascente",
    color: "#F59E0B",
    logo_url: null,
    whatsapp: null,
    privacy_email: "privacidade@sol-nascente.example",
    privacy_notice_version: "2026-12-08",
    pix: null,
  },
  "ong-vazia": {
    slug: "ong-vazia",
    name: "Abrigo Sem Animais",
    color: "#0F766E",
    logo_url: null,
    whatsapp: null,
    privacy_email: null,
    privacy_notice_version: "2026-12-08",
    pix: null,
  },
  // /animals responde 429 (UC018 E4)
  "ong-limite": {
    slug: "ong-limite",
    name: "Patas do Vale",
    color: "#0F766E",
    logo_url: null,
    whatsapp: "5541999990001",
    privacy_email: "privacidade@patas-do-vale.example",
    privacy_notice_version: "2026-12-08",
    pix: null,
  },
  // ONG que falha só na consulta da ONG (aviso de privacidade em erro, C04)
  "ong-falha": {
    slug: "ong-falha",
    name: "Patas do Vale",
    color: "#0F766E",
    logo_url: null,
    whatsapp: null,
    privacy_email: "privacidade@patas-do-vale.example",
    privacy_notice_version: "2026-12-08",
    pix: null,
  },
  // Resposta lenta em todas as rotas (estado de carregamento, C04 e C01)
  "ong-lenta": {
    slug: "ong-lenta",
    name: "Patas do Vale",
    color: "#0F766E",
    logo_url: null,
    whatsapp: "5541999990001",
    privacy_email: "privacidade@patas-do-vale.example",
    privacy_notice_version: "2026-12-08",
    pix: {
      key: "11222333000181",
      payload:
        "00020126360014br.gov.bcb.pix0114112223330001815204000053039865802BR5913Patas do Vale6006BRASIL62070503***63048AE1",
    },
  },
  // Campanhas vazias com Pix cadastrado (C05 vazio)
  "campanhas-vazias": {
    slug: "campanhas-vazias",
    name: "Abrigo Campanhas Vazias",
    color: "#0F766E",
    logo_url: null,
    whatsapp: null,
    privacy_email: null,
    privacy_notice_version: "2026-12-08",
    pix: {
      key: "11222333000181",
      payload:
        "00020126360014br.gov.bcb.pix0114112223330001815204000053039865802BR5913Patas do Vale6006BRASIL62070503***63048AE1",
    },
  },
  // /animals e /animals/:id respondem 500 (UC018 E2 / UC019 E2)
  "ong-erro": {
    slug: "ong-erro",
    name: "Patas do Vale",
    color: "#0F766E",
    logo_url: null,
    whatsapp: "5541999990001",
    privacy_email: "privacidade@patas-do-vale.example",
    privacy_notice_version: "2026-12-08",
    pix: null,
  },
};

function photo(id, url) {
  const thumbnail_url = url.replace(".svg", "-thumb.svg");
  return { id, url, thumbnail_url, alt: null, is_cover: id.endsWith("-1") };
}

// 11 fotos: a ficha mostra no máximo 10; a capa vem primeiro e as demais sem texto salvo
const MEL_PHOTOS = Array.from({ length: 11 }, (_, i) =>
  photo(`foto-mel-${i + 1}`, `${BASE_URL}/media/mel-${i + 1}.svg`),
);
MEL_PHOTOS[0].alt = "Mel deitada no sofá";

const ANIMALS = {
  "patas-do-vale": [
    {
      id: "01m9c8vcew0eq46m232nz5pzcp",
      name: "Mel",
      species: "dog",
      sex: "male",
      size: "small",
      approximate_age: "1 ano(s)",
      story: "Mel é um animal fictício desta demonstração. Gosta de colo e de brincar.",
      status: "available",
      photos: MEL_PHOTOS,
    },
    {
      id: "01m9c8vcg4b8s470e4fb25955j",
      name: "Thor",
      species: "cat",
      sex: "female",
      size: "medium",
      approximate_age: "2 ano(s)",
      story: "Thor está finalizando cuidados veterinários e adora cochilar ao sol.",
      status: "treatment",
      photos: [],
    },
    {
      id: "01m9c8vcgwpyg12pjaavxdgq23",
      name: "Nina",
      species: "dog",
      sex: "female",
      size: "large",
      approximate_age: "3 ano(s)",
      story: "Nina é calma, sociável e vacinada.",
      status: "available",
      photos: [photo("foto-nina-1", `${BASE_URL}/media/nina-1.svg`)],
    },
  ],
  "lar-dos-bigodes": [
    {
      id: "01m9c8vd6kx9366zjct77svqrq",
      name: "Frida",
      species: "dog",
      sex: "male",
      size: "small",
      approximate_age: "1 ano(s)",
      story: "Frida é um animal fictício desta demonstração. Gosta de colo e de brincar.",
      status: "available",
      photos: [photo("foto-frida-1", `${BASE_URL}/media/frida-1.svg`)],
    },
    {
      id: "01m9c8vd7hafk4psz385eft1tv",
      name: "Chico",
      species: "cat",
      sex: "female",
      size: "medium",
      approximate_age: "2 ano(s)",
      story: "Chico adora janelas ensolaradas e carinho.",
      status: "available",
      photos: [photo("foto-chico-1", `${BASE_URL}/media/chico-1.svg`)],
    },
  ],
  "ong-clara": [
    {
      id: "01m9c8ve000000000000000001",
      name: "Bento",
      species: "dog",
      sex: "male",
      size: "medium",
      approximate_age: "2 anos",
      story: "Bento gosta de passeios tranquilos.",
      status: "available",
      photos: [photo("foto-bento-1", `${BASE_URL}/media/bento-1.svg`)],
    },
  ],
  "ong-vazia": [],
};

const CAMPAIGNS = {
  "patas-do-vale": [
    {
      id: "01m9c8vckh9hp6h8832bnpk8rv",
      title: "Ração do mês",
      description: "Campanha fictícia para compra de ração de cães e gatos resgatados.",
      goal_cents: 200000,
      raised_cents: 75000,
      active: true,
    },
    {
      id: "01m9c8vckh9hp6h8832bnpk8rw",
      title: "Castração solidária",
      description: "Meta alcançada com apoio da comunidade.",
      goal_cents: 120000,
      raised_cents: 135000,
      active: true,
    },
  ],
  "lar-dos-bigodes": [
    {
      id: "01m9c8vdagpzbg2vrc7h07s1rg",
      title: "Ração do mês",
      description: "Campanha fictícia.",
      goal_cents: 200000,
      raised_cents: 75000,
      active: true,
    },
  ],
  "ong-clara": [],
  "ong-vazia": [],
};

ANIMALS["ong-lenta"] = ANIMALS["patas-do-vale"];
CAMPAIGNS["ong-lenta"] = CAMPAIGNS["patas-do-vale"];
CAMPAIGNS["campanhas-vazias"] = [];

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

// ong-lenta responde depois de 4 s (estado de carregamento nos testes de tela)
const SLOW_MS = 4000;
const server = http.createServer((req, res) => {
  const slow = new URL(req.url ?? "/", BASE_URL).pathname.includes("/ong-lenta");
  if (slow) {
    setTimeout(() => handleRequest(req, res), SLOW_MS);
    return;
  }
  handleRequest(req, res);
});

function handleRequest(req, res) {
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
    if (slug === "ong-falha") {
      sendProblem(res, 500, "Falha simulada.");
      return;
    }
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
    if (slug === "ong-limite") {
      sendProblem(res, 429, "Muitas requisições.");
      return;
    }
    if (slug === "ong-erro") {
      sendProblem(res, 500, "Falha simulada.");
      return;
    }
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
    if (slug === "ong-erro") {
      sendProblem(res, 500, "Falha simulada.");
      return;
    }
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

      if (body.name === "RATE_LIMIT") {
        sendProblem(res, 429, "Muitas tentativas.");
        return;
      }
      if (body.name === "CONFLICT_409") {
        sendProblem(res, 409, "A ONG ainda não cadastrou um e-mail de privacidade.");
        return;
      }
      if (body.name === "INVALID_PHONE") {
        sendProblem(res, 422, "Dados inválidos.", {
          errors: { phone: ["Informe um telefone válido com DDD."] },
        });
        return;
      }
      if (!body.name || !body.phone || body.is_adult !== true || !body.privacy_notice_version) {
        sendProblem(res, 422, "Dados inválidos.", {
          errors: { name: ["Preencha todos os campos obrigatórios."] },
        });
        return;
      }

      const { whatsapp } = ONGS[slug];
      sendJson(res, 201, {
        data: {
          whatsapp_url: whatsapp
            ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(`Olá! Tenho interesse em adotar ${animal.name}.`)}`
            : null,
        },
      });
    });
    return;
  }

  const campaignsMatch = pathname.match(/^\/api\/v1\/public\/([^/]+)\/campaigns$/);
  if (req.method === "GET" && campaignsMatch) {
    const slug = decodeURIComponent(campaignsMatch[1]);
    if (slug === "campanhas-fora") {
      sendProblem(res, 500, "Falha simulada.");
      return;
    }
    const list = CAMPAIGNS[slug];
    if (!list) {
      sendProblem(res, 404, "Não encontrado.");
      return;
    }
    sendJson(res, 200, { data: list });
    return;
  }

  sendProblem(res, 404, "Rota não encontrada.");
}

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`Mock API listening on ${BASE_URL}\n`);
});
