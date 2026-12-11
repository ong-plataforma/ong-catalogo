import type { PublicAnimal, PublicOng } from "@/lib/contracts/schemas";

export const ONG_PATAS_DO_VALE: PublicOng = {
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
};

export const ONG_LAR_DOS_BIGODES: PublicOng = {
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
};

export const ANIMAL_MEL: PublicAnimal = {
  id: "01m9c8vcew0eq46m232nz5pzcp",
  name: "Mel",
  species: "dog",
  sex: "male",
  size: "small",
  approximate_age: "1 ano(s)",
  story: "Mel é um animal fictício desta demonstração. Gosta de colo e de brincar.",
  status: "available",
  photos: [
    {
      id: "01m9c8vcfme54se0jck9gcf9xs",
      url: "http://localhost:8000/storage/ongs/patas/demo-0.webp",
      thumbnail_url: "http://localhost:8000/storage/ongs/patas/demo-0.webp",
      alt: null,
      is_cover: false,
    },
    {
      id: "01m9c8vcfme54se0jck9gcf9xt",
      url: "http://localhost:8000/storage/ongs/patas/demo-1.webp",
      thumbnail_url: "http://localhost:8000/storage/ongs/patas/demo-1.webp",
      alt: null,
      is_cover: false,
    },
  ],
};

export const ANIMAL_THOR: PublicAnimal = {
  id: "01m9c8vcg4b8s470e4fb25955j",
  name: "Thor",
  species: "cat",
  sex: "female",
  size: "medium",
  approximate_age: "2 ano(s)",
  story: "Thor está em acompanhamento veterinário e adora carinho.",
  status: "treatment",
  photos: [],
};

export const ANIMAL_FRIDA: PublicAnimal = {
  id: "01m9c8vd6kx9366zjct77svqrq",
  name: "Frida",
  species: "dog",
  sex: "female",
  size: "large",
  approximate_age: "3 ano(s)",
  story: "Frida é dócil e tranquila.",
  status: "available",
  photos: [
    {
      id: "01m9c8vd7arcw0xzvcb2pna92c",
      url: "http://localhost:8000/storage/ongs/bigodes/demo-0.webp",
      thumbnail_url: "http://localhost:8000/storage/ongs/bigodes/demo-0.webp",
      alt: null,
      is_cover: false,
    },
  ],
};
