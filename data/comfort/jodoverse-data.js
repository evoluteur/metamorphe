export const jodoverse = [
  {
    url: "https://jodoverse.fandom.com/wiki/John_DiFool_(Character)",
    name: "John DiFool",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Deepo_(Character)",
    name: "Deepo",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/The_Metabaron_(Character)",
    name: "The Metabaron",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Tanatah_(Character)",
    name: "Tanatah",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Animah_(Character)",
    name: "Animah",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Kill_Wolfhead_(Character)",
    name: "Kill Wolfhead",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Solune_(Character)",
    name: "Solune",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/The_Prezident_(Character)",
    name: "The Prezident",
  },
  {
    url: "https://jodoverse.fandom.com/wiki/Raimo_(Character)",
    name: "Raimo",
  },
];

jodoverse.forEach((c) => {
  c.login = c.name?.replaceAll(" ", "").toLowerCase();
});
