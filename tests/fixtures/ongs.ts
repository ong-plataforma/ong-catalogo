import type { AnimalPublico, OngPublica } from "@/lib/contracts/schemas";

export const ONG_PATAS_DO_VALE: OngPublica = {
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
};

export const ONG_LAR_DOS_BIGODES: OngPublica = {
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
};

export const ANIMAL_MEL: AnimalPublico = {
  id: "01m9c8vcew0eq46m232nz5pzcp",
  nome: "Mel",
  especie: "cao",
  sexo: "macho",
  porte: "pequeno",
  idade_aproximada: "1 ano(s)",
  historia: "Mel é um animal fictício desta demonstração. Gosta de colo e de brincar.",
  status: "disponivel",
  fotos: [
    {
      id: "01m9c8vcfme54se0jck9gcf9xs",
      url: "http://localhost:8000/storage/ongs/patas/demo-0.webp",
    },
    {
      id: "01m9c8vcfme54se0jck9gcf9xt",
      url: "http://localhost:8000/storage/ongs/patas/demo-1.webp",
    },
  ],
};

export const ANIMAL_THOR: AnimalPublico = {
  id: "01m9c8vcg4b8s470e4fb25955j",
  nome: "Thor",
  especie: "gato",
  sexo: "femea",
  porte: "medio",
  idade_aproximada: "2 ano(s)",
  historia: "Thor está em acompanhamento veterinário e adora carinho.",
  status: "tratamento",
  fotos: [],
};

export const ANIMAL_FRIDA: AnimalPublico = {
  id: "01m9c8vd6kx9366zjct77svqrq",
  nome: "Frida",
  especie: "cao",
  sexo: "femea",
  porte: "grande",
  idade_aproximada: "3 ano(s)",
  historia: "Frida é dócil e tranquila.",
  status: "disponivel",
  fotos: [
    {
      id: "01m9c8vd7arcw0xzvcb2pna92c",
      url: "http://localhost:8000/storage/ongs/bigodes/demo-0.webp",
    },
  ],
};
