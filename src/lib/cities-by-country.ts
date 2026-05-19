/** Sentinel last option in city lists — stored value is manual text, not this label. */
export const CITY_OTHER = "Other";

export const CITIES_BY_COUNTRY: Record<string, readonly string[]> = {
  Mexico: [
    "Mexico City",
    "Guadalajara",
    "Monterrey",
    "Puebla",
    "Tijuana",
    "León",
    "Juárez",
    "Mérida",
    "San Luis Potosí",
    "Querétaro",
    CITY_OTHER
  ],
  "United States": [
    "New York",
    "Los Angeles",
    "Chicago",
    "Houston",
    "Phoenix",
    "Philadelphia",
    "San Antonio",
    "San Diego",
    "Dallas",
    "San Francisco",
    "Seattle",
    "Boston",
    "Miami",
    "Austin",
    "Denver",
    CITY_OTHER
  ],
  Colombia: [
    "Bogotá",
    "Medellín",
    "Cali",
    "Barranquilla",
    "Cartagena",
    "Bucaramanga",
    "Manizales",
    "Pereira",
    "Santa Marta",
    CITY_OTHER
  ],
  Brazil: [
    "São Paulo",
    "Rio de Janeiro",
    "Brasília",
    "Salvador",
    "Fortaleza",
    "Belo Horizonte",
    "Manaus",
    "Curitiba",
    "Recife",
    CITY_OTHER
  ],
  Argentina: [
    "Buenos Aires",
    "Córdoba",
    "Rosario",
    "Mendoza",
    "La Plata",
    "San Miguel de Tucumán",
    "Mar del Plata",
    CITY_OTHER
  ],
  Chile: [
    "Santiago",
    "Valparaíso",
    "Concepción",
    "La Serena",
    "Antofagasta",
    "Temuco",
    CITY_OTHER
  ],
  Spain: [
    "Madrid",
    "Barcelona",
    "Valencia",
    "Seville",
    "Zaragoza",
    "Málaga",
    "Bilbao",
    CITY_OTHER
  ],
  "United Kingdom": [
    "London",
    "Manchester",
    "Birmingham",
    "Leeds",
    "Glasgow",
    "Liverpool",
    "Edinburgh",
    "Bristol",
    CITY_OTHER
  ],
  Canada: [
    "Toronto",
    "Vancouver",
    "Montreal",
    "Calgary",
    "Edmonton",
    "Ottawa",
    "Winnipeg",
    CITY_OTHER
  ]
};

export function getCitiesForCountry(country: string): readonly string[] {
  return CITIES_BY_COUNTRY[country] ?? [CITY_OTHER];
}

export function isListedCity(country: string, city: string): boolean {
  if (!city) return false;
  const cities = getCitiesForCountry(country);
  return cities.includes(city) && city !== CITY_OTHER;
}

export function countryHasCityList(country: string): boolean {
  const cities = getCitiesForCountry(country);
  return cities.length > 1 || (cities.length === 1 && cities[0] !== CITY_OTHER);
}
