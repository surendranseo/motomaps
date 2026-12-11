export interface MainCitySeed {
  slug: string;
  name: string;
  tamilName: string;
  districtName: string;
  districtSlug: string;
  region: "Northern" | "Western" | "Central" | "Cauvery Delta" | "Southern";
  landmarkName: string;
  description: string;
  imagePath: string;
  imageAlt: string;
}

export const TAMIL_NADU_MAIN_CITIES: MainCitySeed[] = [
  {
    slug: "hosur",
    name: "Hosur",
    tamilName: "ஓசூர்",
    districtName: "Krishnagiri",
    districtSlug: "krishnagiri",
    region: "Northern",
    landmarkName: "Chandira Choodeswarar Hill Temple",
    description:
      "Major automobile and EV manufacturing hub along NH-44 bordering Bengaluru with active commercial and passenger vehicle markets.",
    imagePath: "/cities/hosur.webp",
    imageAlt: "Chandira Choodeswarar Temple hilltop in Hosur, Tamil Nadu",
  },
  {
    slug: "ooty",
    name: "Ooty (Udhagamandalam)",
    tamilName: "ஊட்டி",
    districtName: "The Nilgiris",
    districtSlug: "the-nilgiris",
    region: "Western",
    landmarkName: "Nilgiri Mountain Railway & Tea Hills",
    description:
      "Queen of Hill Stations featuring 4x4 SUVs, tourist cabs, mountain-ready two-wheelers, and hill-station automotive services.",
    imagePath: "/cities/ooty.webp",
    imageAlt: "Nilgiri tea plantations and mountain railway in Ooty, Tamil Nadu",
  },
  {
    slug: "kodaikanal",
    name: "Kodaikanal",
    tamilName: "கொடைக்கானல்",
    districtName: "Dindigul",
    districtSlug: "dindigul",
    region: "Central",
    landmarkName: "Kodaikanal Lake & Palani Hills",
    description:
      "Popular Palani Hills destination served by tourist fleet operators, SUV specialists, and hill-route roadside workshops.",
    imagePath: "/cities/kodaikanal.webp",
    imageAlt: "Kodaikanal Lake surrounded by pine forests in Tamil Nadu",
  },
  {
    slug: "pollachi",
    name: "Pollachi",
    tamilName: "பொள்ளாச்சி",
    districtName: "Coimbatore",
    districtSlug: "coimbatore",
    region: "Western",
    landmarkName: "Anamalai Foothills & Coconut Groves",
    description:
      "Western Tamil Nadu agricultural and commercial market connecting Coimbatore, Palakkad, and Valparai with tractors, SUVs, and garages.",
    imagePath: "/cities/pollachi.webp",
    imageAlt: "Coconut palm groves and Anamalai hills in Pollachi, Tamil Nadu",
  },
  {
    slug: "kumbakonam",
    name: "Kumbakonam",
    tamilName: "கும்பகோணம்",
    districtName: "Thanjavur",
    districtSlug: "thanjavur",
    region: "Cauvery Delta",
    landmarkName: "Mahamaham Tank & Temple Towers",
    description:
      "Historic Cauvery Delta commercial town with active two-wheeler, family car, farm equipment, and service centre demand.",
    imagePath: "/cities/kumbakonam.webp",
    imageAlt: "Mahamaham Tank and Dravidian temple gopurams in Kumbakonam, Tamil Nadu",
  },
  {
    slug: "nagercoil",
    name: "Nagercoil",
    tamilName: "நாகர்கோவில்",
    districtName: "Kanniyakumari",
    districtSlug: "kanniyakumari",
    region: "Southern",
    landmarkName: "Western Ghats & Aralvaimozhi Pass",
    description:
      "Southernmost Tamil Nadu commercial centre connecting NH-44 and Kerala border routes with dealers, accessories, and service hubs.",
    imagePath: "/cities/nagercoil.webp",
    imageAlt: "Green paddy fields and Western Ghats hills in Nagercoil, Tamil Nadu",
  },
  {
    slug: "karaikudi",
    name: "Karaikudi",
    tamilName: "காரைக்குடி",
    districtName: "Sivaganga",
    districtSlug: "sivaganga",
    region: "Southern",
    landmarkName: "Chettinad Heritage Mansions",
    description:
      "Heart of Chettinad region with growing pre-owned car, two-wheeler, spare parts, and detailing demand across southern districts.",
    imagePath: "/cities/karaikudi.webp",
    imageAlt: "Heritage Chettinad mansion facade in Karaikudi, Tamil Nadu",
  },
  {
    slug: "mamallapuram",
    name: "Mamallapuram",
    tamilName: "மாமல்லபுரம்",
    districtName: "Chengalpattu",
    districtSlug: "chengalpattu",
    region: "Northern",
    landmarkName: "UNESCO Shore Temple & ECR Coast",
    description:
      "Coastal East Coast Road (ECR) heritage hub connecting Chennai and Puducherry with rentals, EV charging, and touring riders.",
    imagePath: "/cities/mamallapuram.webp",
    imageAlt: "Shore Temple overlooking the Bay of Bengal in Mamallapuram, Tamil Nadu",
  },
];
