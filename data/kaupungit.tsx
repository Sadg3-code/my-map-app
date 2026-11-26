export type City = { name: string; latitude: number; longitude: number; zoom: number };

export const CITIES: City[] = [
  { name: "Jyväskylä", latitude: 62.2415, longitude: 25.7209, zoom: 12 },
  { name: "Helsinki", latitude: 60.1699, longitude: 24.9384, zoom: 11 },
  { name: "Tampere", latitude: 61.4978, longitude: 23.761, zoom: 11 },
  { name: "Turku", latitude: 60.4518, longitude: 22.2666, zoom: 11 },
  { name: "Oulu", latitude: 65.0121, longitude: 25.4651, zoom: 11 },
  { name: "Kuopio", latitude: 62.8924, longitude: 27.677, zoom: 12 },
  { name: "Lahti", latitude: 60.9827, longitude: 25.6612, zoom: 12 },
];