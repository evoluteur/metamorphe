/*
Planet data, including physical and orbital characteristics, as well as descriptions.

source:
https://github.com/Lazzaro83/Solar-System/blob/master/planets.json
*/

const planets2 = [
  {
    id: 1,
    position: 1,
    name: "Mercury",
    image: "http://space-facts.com/wp-content/uploads/mercury-transparent.png",
    velocity: 47,
    distance: 58,
    description:
      "Mercury is the closest planet to the Sun and due to its proximity it is not easily seen except during twilight. For every two orbits of the Sun, Mercury completes three rotations about its axis and up until 1965 it was thought that the same side of Mercury constantly faced the Sun. Thirteen times a century Mercury can be observed from the Earth passing across the face of the Sun in an event called a transit, the next will occur on the 9th May 2016.",
  },
  {
    id: 2,
    position: 2,
    name: "Venus",
    image: "http://space-facts.com/wp-content/uploads/venus-transparent.png",
    velocity: 35,
    distance: 108,
    description:
      "Venus is the second planet from the Sun and is the second brightest object in the night sky after the Moon. Named after the Roman goddess of love and beauty, Venus is the second largest terrestrial planet and is sometimes referred to as the Earth’s sister planet due the their similar size and mass. The surface of the planet is obscured by an opaque layer of clouds made up of sulphuric acid.",
  },
  {
    id: 3,
    position: 3,
    name: "Earth",
    image: "http://space-facts.com/wp-content/uploads/earth-transparent.png",
    velocity: 29,
    distance: 149,
    description:
      "Earth is the third planet from the Sun and is the largest of the terrestrial planets. The Earth is the only planet in our solar system not to be named after a Greek or Roman deity. The Earth was formed approximately 4.54 billion years ago and is the only known planet to support life.",
  },
  {
    id: 4,
    position: 4,
    name: "Mars",
    image: "http://space-facts.com/wp-content/uploads/mars-transparent.png",
    velocity: 24,
    distance: 227,
    description:
      "Mars is the fourth planet from the Sun and is the second smallest planet in the solar system. Named after the Roman god of war, Mars is also often described as the “Red Planet” due to its reddish appearance. Mars is a terrestrial planet with a thin atmosphere composed primarily of carbon dioxide.",
  },
  {
    id: 5,
    position: 5,
    name: "Jupiter",
    image: "http://space-facts.com/wp-content/uploads/jupiter-transparent.png",
    velocity: 13,
    distance: 778,
    description:
      "The planet Jupiter is the fifth planet out from the Sun, and is two and a half times more massive than all the other planets in the solar system combined. It is made primarily of gases and is therefore known as a “gas giant”.",
  },
  {
    id: 6,
    position: 6,
    name: "Saturn",
    image: "http://space-facts.com/wp-content/uploads/saturn-transparent.png",
    velocity: 9,
    distance: 1426,
    description:
      "Saturn is the sixth planet from the Sun and the most distant that can be seen with the naked eye. Saturn is the second largest planet and is best known for its fabulous ring system that was first observed in 1610 by the astronomer Galileo Galilei. Like Jupiter, Saturn is a gas giant and is composed of similar gasses including hydrogen, helium and methane.",
  },
  {
    id: 7,
    position: 7,
    name: "Uranus",
    image: "http://space-facts.com/wp-content/uploads/uranus-transparent.png",
    velocity: 6,
    distance: 2870,
    description:
      "Uranus is the seventh planet from the Sun. While being visible to the naked eye, it was not recognised as a planet due to its dimness and slow orbit. Uranus became the first planet discovered with the use of a telescope. Uranus is tipped over on its side with an axial tilt of 98 degrees. It is often described as “rolling around the Sun on its side.”",
  },
  {
    id: 8,
    position: 8,
    name: "Neptune",
    image: "http://space-facts.com/wp-content/uploads/neptune-transparent.png",
    velocity: 5,
    distance: 4498,
    description:
      "Neptune is the eighth planet from the Sun making it the most distant in the solar system. This gas giant planet may have formed much closer to the Sun in early solar system history before migrating to its present position.",
  },
  {
    id: 9,
    position: 0,
    name: "Sun",
    image: "http://pngimg.com/uploads/sun/sun_PNG13424.png",
    velocity: 220,
    distance: 0,
    description:
      "The Sun (or Sol), is the star (not a planet) at the centre of our solar system and is responsible for the Earth’s climate and weather. The Sun is an almost perfect sphere with a difference of just 10km in diameter between the poles and the equator. The average radius of the Sun is 695,508 km (109.2 x that of the Earth) of which 20–25% is the core.",
  },
];

/*

  description: "Zodiac signs and associated information, both Western and Eastern.",
  source: "https://en.wikipedia.org/wiki/Astrological_sign",

*/

const planets1 = [
  {
    name: "Mercury",
    equatorial_diameter: 0.382,
    mass: 0.06,
    semi_major_axis: 0.39,
    orbital_period: 0.24,
    inclination_to_suns_equator: 3.38,
    orbital_eccentricity: 0.206,
    rotation_period: 58.64,
    confirmed_moons: 0,
    axial_tilt: 0.04,
    rings: false,
    atmosphere: "minimal",
  },
  {
    name: "Venus",
    equatorial_diameter: 0.949,
    mass: 0.82,
    semi_major_axis: 0.72,
    orbital_period: 0.62,
    inclination_to_suns_equator: 3.86,
    orbital_eccentricity: 0.007,
    rotation_period: "−243.02",
    confirmed_moons: 0,
    axial_tilt: 177.36,
    rings: false,
    atmosphere: "CO2, N2",
  },
  {
    name: "Earth",
    equatorial_diameter: 1,
    mass: 1,
    semi_major_axis: 1,
    orbital_period: 1,
    inclination_to_suns_equator: 7.25,
    orbital_eccentricity: 0.017,
    rotation_period: 1,
    confirmed_moons: 1,
    axial_tilt: 23.44,
    rings: false,
    atmosphere: "N2, O2, Ar",
  },
  {
    name: "Mars",
    equatorial_diameter: 0.532,
    mass: 0.11,
    semi_major_axis: 1.52,
    orbital_period: 1.88,
    inclination_to_suns_equator: 5.65,
    orbital_eccentricity: 0.093,
    rotation_period: 1.03,
    confirmed_moons: 2,
    axial_tilt: 25.19,
    rings: false,
    atmosphere: "CO2, N2, Ar",
  },
  {
    name: "Jupiter",
    equatorial_diameter: 11.209,
    mass: 317.8,
    semi_major_axis: 5.2,
    orbital_period: 11.86,
    inclination_to_suns_equator: 6.09,
    orbital_eccentricity: 0.048,
    rotation_period: 0.41,
    confirmed_moons: 79,
    axial_tilt: 3.13,
    rings: true,
    atmosphere: "H2, He",
  },
  {
    name: "Saturn",
    equatorial_diameter: 9.449,
    mass: 95.2,
    semi_major_axis: 9.54,
    orbital_period: 29.46,
    inclination_to_suns_equator: 5.51,
    orbital_eccentricity: 0.054,
    rotation_period: 0.43,
    confirmed_moons: 82,
    axial_tilt: 26.73,
    rings: true,
    atmosphere: "H2, He",
  },
  {
    name: "Uranus",
    equatorial_diameter: 4.007,
    mass: 14.6,
    semi_major_axis: 19.22,
    orbital_period: 84.01,
    inclination_to_suns_equator: 6.48,
    orbital_eccentricity: 0.047,
    rotation_period: "−0.72",
    confirmed_moons: 27,
    axial_tilt: 97.77,
    rings: true,
    atmosphere: "H2, He, CH4",
  },
  {
    name: "Neptune",
    equatorial_diameter: 3.883,
    mass: 17.2,
    semi_major_axis: 30.06,
    orbital_period: 164.8,
    inclination_to_suns_equator: 6.43,
    orbital_eccentricity: 0.009,
    rotation_period: 0.67,
    confirmed_moons: 14,
    axial_tilt: 28.32,
    rings: true,
    atmosphere: "H2, He, CH4",
  },
];

const planets = planets2.map((p, idx) => ({
  ...p,
  ...planets1[idx],
}));

export const planet = planets;
