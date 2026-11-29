/*

  description: "Zodiac signs and associated information, both Western and Eastern.",
  source: "https://en.wikipedia.org/wiki/Astrological_sign",

*/

export const signEast = [
  {
    name: "Rat",
    yinyang: "Yang",
    direction: 1,
    season: "Mid-Winter",
    element: 5,
    trine: "1st",
    years: [
      1900, 1912, 1924, 1936, 1948, 1960, 1972, 1984, 1996, 2008, 2020, 2032,
    ],
    unicode_symbol: "子",
  },
  {
    name: "Ox",
    yinyang: "Yin",
    direction: 1,
    season: "Late Winter",
    element: 3,
    trine: "2nd",
    years: [
      1901, 1913, 1925, 1937, 1949, 1961, 1973, 1985, 1997, 2009, 2021, 2033,
    ],
    unicode_symbol: "丑",
  },
  {
    name: "Tiger",
    yinyang: "Yang",
    direction: 2,
    season: "Early Spring",
    element: 1,
    trine: "3rd",
    years: [
      1902, 1914, 1926, 1938, 1950, 1962, 1974, 1986, 1998, 2010, 2022, 2034,
    ],
    unicode_symbol: "寅",
  },
  {
    name: "Rabbit",
    yinyang: "Yin",
    direction: 2,
    season: "Mid-Spring",
    element: 1,
    trine: "4th",
    years: [
      1903, 1915, 1927, 1939, 1951, 1963, 1975, 1987, 1999, 2011, 2023, 2035,
    ],
    unicode_symbol: "卯",
  },
  {
    name: "Dragon",
    yinyang: "Yang",
    direction: 2,
    season: "Late Spring",
    element: 3,
    trine: "1st",
    years: [
      1904, 1916, 1928, 1940, 1952, 1964, 1976, 1988, 2000, 2012, 2024, 2036,
    ],
    unicode_symbol: "辰",
  },
  {
    name: "Snake",
    yinyang: "Yin",
    direction: 3,
    season: "Early Summer",
    element: 2,
    trine: "2nd",
    years: [
      1905, 1917, 1929, 1941, 1953, 1965, 1977, 1989, 2001, 2013, 2025, 2037,
    ],
    unicode_symbol: "巳",
  },
  {
    name: "Horse",
    yinyang: "Yang",
    direction: 3,
    season: "Mid-Summer",
    element: 2,
    trine: "3rd",
    years: [
      1906, 1918, 1930, 1942, 1954, 1966, 1978, 1990, 2002, 2014, 2026, 2038,
    ],
    unicode_symbol: "午",
  },
  {
    name: "Goat",
    yinyang: "Yin",
    direction: 3,
    season: "Late Summer",
    element: 3,
    trine: "4th",
    years: [
      1907, 1919, 1931, 1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027, 2039,
    ],
    unicode_symbol: "未",
  },
  {
    name: "Monkey",
    yinyang: "Yang",
    direction: 4,
    season: "Early Autumn",
    element: 4,
    trine: "1st",
    years: [
      1908, 1920, 1932, 1944, 1956, 1968, 1980, 1992, 2004, 2016, 2028, 2040,
    ],
    unicode_symbol: "申",
  },
  {
    name: "Rooster",
    yinyang: "Yin",
    direction: 4,
    season: "Mid-Autumn",
    element: 4,
    trine: "2nd",
    years: [
      1909, 1921, 1933, 1945, 1957, 1969, 1981, 1993, 2005, 2017, 2029, 2041,
    ],
    unicode_symbol: "酉",
  },
  {
    name: "Dog",
    yinyang: "Yang",
    direction: 4,
    season: "Late Autumn",
    element: 3,
    trine: "3rd",
    years: [
      1910, 1922, 1934, 1946, 1958, 1970, 1982, 1994, 2006, 2018, 2030, 2042,
    ],
    unicode_symbol: "戌",
  },
  {
    name: "Pig",
    yinyang: "Yin",
    direction: 1,
    season: "Early Winter",
    element: 5,
    trine: "4th",
    years: [
      1911, 1923, 1935, 1947, 1959, 1971, 1983, 1995, 2007, 2019, 2031, 2043,
    ],
    unicode_symbol: "亥",
  },
];

eastern_signs.forEach((c) => {
  c.icon = `pix/astro/${c.code?.toLowerCase()}.png`;
  c.years = c.years.join(", ");
});

