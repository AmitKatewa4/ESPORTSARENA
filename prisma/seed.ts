import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const GAMES = [
  {
    slug: "ea-fc-26",
    name: "EA Sports FC 26",
    iconUrl: null,
    description: "Football simulator — 1v1 and Pro Clubs tournaments.",
    statSchema: {
      fields: [
        { key: "goals", label: "Goals", type: "int" },
        { key: "assists", label: "Assists", type: "int" },
        { key: "shots", label: "Shots", type: "int" },
        { key: "possession", label: "Possession %", type: "int" },
      ],
    },
    formatCatalog: {
      modes: ["1v1", "pro-clubs-11v11"],
      structures: ["single-elim", "double-elim", "round-robin", "groups-knockout"],
    },
  },
  {
    slug: "bgmi",
    name: "BGMI",
    iconUrl: null,
    description: "Battlegrounds Mobile India — squad battle royale.",
    statSchema: {
      fields: [
        { key: "placement", label: "Placement", type: "int" },
        { key: "kills", label: "Kills", type: "int" },
        { key: "damage", label: "Damage", type: "int" },
        { key: "survivalSeconds", label: "Survival (sec)", type: "int" },
      ],
    },
    formatCatalog: {
      modes: ["squad-4", "duo", "solo"],
      structures: ["round-robin", "groups-knockout"],
    },
  },
  {
    slug: "valorant",
    name: "Valorant",
    iconUrl: null,
    description: "5v5 tactical FPS by Riot Games.",
    statSchema: {
      fields: [
        { key: "kills", label: "Kills", type: "int" },
        { key: "deaths", label: "Deaths", type: "int" },
        { key: "assists", label: "Assists", type: "int" },
        { key: "acs", label: "ACS", type: "int" },
        { key: "hsPercent", label: "HS %", type: "int" },
      ],
    },
    formatCatalog: {
      modes: ["5v5"],
      structures: ["single-elim", "double-elim", "swiss", "groups-knockout"],
    },
  },
  {
    slug: "free-fire",
    name: "Free Fire",
    iconUrl: null,
    description: "Mobile battle royale by Garena.",
    statSchema: {
      fields: [
        { key: "placement", label: "Placement", type: "int" },
        { key: "kills", label: "Kills", type: "int" },
        { key: "boosterPoints", label: "Booster Points", type: "int" },
      ],
    },
    formatCatalog: {
      modes: ["squad-4", "duo", "solo"],
      structures: ["round-robin", "groups-knockout"],
    },
  },
  {
    slug: "cs2",
    name: "Counter-Strike 2",
    iconUrl: null,
    description: "5v5 tactical FPS by Valve.",
    statSchema: {
      fields: [
        { key: "kills", label: "Kills", type: "int" },
        { key: "deaths", label: "Deaths", type: "int" },
        { key: "assists", label: "Assists", type: "int" },
        { key: "adr", label: "ADR", type: "int" },
        { key: "hsPercent", label: "HS %", type: "int" },
      ],
    },
    formatCatalog: {
      modes: ["5v5"],
      structures: ["single-elim", "double-elim", "swiss"],
    },
  },
];

async function main() {
  for (const g of GAMES) {
    await prisma.game.upsert({
      where: { slug: g.slug },
      update: {
        name: g.name,
        description: g.description,
        statSchema: g.statSchema,
        formatCatalog: g.formatCatalog,
      },
      create: g,
    });
  }
  console.log(`Seeded ${GAMES.length} games.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
