import type { PieceDefinition } from "../types";

export const arcanePieces: {
  zoneNord: PieceDefinition[];
  zoneEclat: PieceDefinition[];
  zoneAbime: PieceDefinition[];
} = {
  zoneNord: [
    {
      slug: "veste-tempete",
      name: "Veste Tempete",
      category: "outerwear",
      description:
        "Structure architecturale. Le tissu defie le vent comme une membrane vivante.",
      model: "/models/garments/arcane/veste-tempete.glb",
      colorways: [
        { name: "Obsidienne", hex: "#1a1a2e" },
        { name: "Cendre", hex: "#8b8b8b" },
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      price: { amount: 420, currency: "EUR" },
      story: [
        { type: "text", content: "Nee d'une fibre qui n'existait pas encore." },
        { type: "text", content: "Tissee dans le silence d'un atelier sans murs." },
        { type: "text", content: "Coupee par des mains qui pensent en volumes." },
      ],
      position: [-3, 0.5, -2],
      worldScale: 1.2,
      universeColor: "#0EA5E9", // Ice blue — storm, wind, cold architecture
      universeBg: "#020B18",
    },
    {
      slug: "pull-brume",
      name: "Pull Brume",
      category: "tops",
      description: "Maille etheree. Se dissout dans la lumiere rasante.",
      model: "/models/garments/arcane/pull-brume.glb",
      colorways: [
        { name: "Brume", hex: "#d4c5e2" },
        { name: "Nuit", hex: "#0f0f23" },
      ],
      sizes: ["S", "M", "L", "XL"],
      price: { amount: 280, currency: "EUR" },
      story: [
        { type: "text", content: "La maille respire." },
        { type: "text", content: "Chaque fil est un chemin." },
      ],
      position: [2, -0.3, -1],
      universeColor: "#F59E0B", // Warm gold — morning light, mist dissolving
      universeBg: "#1A1000",
    },
  ],
  zoneEclat: [
    {
      slug: "pantalon-fracture",
      name: "Pantalon Fracture",
      category: "bottoms",
      description:
        "Taille haute, pinces structurelles, ceinture a nouer. Chevilles ajustees avec boucles metalliques. Le tissu porte ses cicatrices — chaque pli est intentionnel.",
      model: "/models/garments/arcane/pantalon-fracture.glb",
      images: ["/images/garments/arcane/pantalon-fracture.jpg"],
      colorways: [
        { name: "Schiste", hex: "#1a1a1a" },
        { name: "Quartz", hex: "#f0e6ff" },
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      price: { amount: 340, currency: "EUR" },
      story: [
        { type: "text", content: "Casse pour mieux tenir." },
        { type: "text", content: "Les lignes de fracture sont les plus fortes." },
        { type: "text", content: "Chaque pli est une decision. Chaque boucle, un point d'ancrage." },
      ],
      position: [0, 0, -3],
      worldScale: 1.1,
      universeColor: "#EF4444", // Blood red — fracture, raw, exposed
      universeBg: "#180505",
    },
  ],
  zoneAbime: [
    {
      slug: "manteau-silence",
      name: "Manteau Silence",
      category: "outerwear",
      description: "Enveloppe totale. Le monde s'eteint quand on le porte.",
      model: "/models/garments/arcane/manteau-silence.glb",
      colorways: [
        { name: "Void", hex: "#000000" },
        { name: "Phosphore", hex: "#c026d3" },
      ],
      sizes: ["S", "M", "L"],
      price: { amount: 680, currency: "EUR" },
      story: [
        { type: "text", content: "Le silence a une texture." },
        { type: "text", content: "Ce manteau en est fait." },
      ],
      position: [1, 1, -4],
      worldScale: 1.5,
      universeColor: "#F5F5F5", // Pure white — silence, void inverted
      universeBg: "#0A0A0A",
    },
    {
      slug: "gant-spectre",
      name: "Gant Spectre",
      category: "accessories",
      description: "Invisible a l'oeil. Perceptible au toucher.",
      model: "/models/garments/arcane/gant-spectre.glb",
      colorways: [{ name: "Spectre", hex: "#1a0a2e" }],
      sizes: ["S", "M", "L"],
      price: { amount: 160, currency: "EUR" },
      story: [
        { type: "text", content: "Ce que la main sait, l'oeil ne voit pas." },
      ],
      position: [-2, -1, -5],
      isHidden: true,
      universeColor: "#22D3EE",
      universeBg: "#001015",
    },
  ],
};
