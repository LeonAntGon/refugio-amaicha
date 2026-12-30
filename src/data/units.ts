import { photo, type Photo } from "./photos";

export type Unit = {
  /** Parte de la dirección (/alojamientos/<slug>) y slug de la cabaña en Zentt. */
  slug: string;
  name: string;
  /** Número de la placa junto a la puerta. Solo las casas de Embalse. */
  number?: number;
  place: "Embalse" | "Santa Rosa de Calamuchita";
  /** Color tomado de las telas y detalles de cada casa. */
  color: string;
  ink: string;
  capacity: number;
  /** El camping no publica un máximo: `capacity` solo limita el contador del formulario. */
  capacityLabel: string;
  title: string;
  summary: string;
  details: string[];
  /** Las primeras cuatro son las que se ven en la portada. */
  photos: Photo[];
};

/** Lo que tienen las cinco casas de Embalse. */
export const everyHouse = [
  "Cocina con heladera",
  "Vajilla y utensilios",
  "Baño privado con agua caliente",
  "Calefactor y ventiladores",
  "Wifi",
  "Cochera techada",
  "Asador afuera",
];

export const units: Unit[] = [
  {
    slug: "casa-1",
    name: "Casa 1",
    number: 1,
    place: "Embalse",
    color: "#f0ae2c",
    ink: "#2b160b",
    capacity: 4,
    capacityLabel: "Hasta 4 personas",
    title: "Casa 1, para cuatro",
    summary: "Un dormitorio, cocina comedor con mucha luz y dos sillones de mimbre en la entrada.",
    details: ["Un dormitorio con cama grande y cucheta", "Cocina comedor", "Microondas"],
    photos: [
      photo("casa-1-02", "Casa 1: cocina comedor con cortinas amarillas y mesa para cuatro"),
      photo("casa-1-01", "Casa 1: sillones de mimbre al sol en la entrada"),
      photo("casa-1-03", "Casa 1: dormitorio con cama grande y cucheta"),
      photo("casa-1-04", "Casa 1: baño con azulejos celestes"),
      photo("exterior-02", "Agapantos en flor bajo la media sombra"),
    ],
  },
  {
    slug: "casa-2",
    name: "Casa 2",
    number: 2,
    place: "Embalse",
    color: "#a4502a",
    ink: "#ffffff",
    capacity: 4,
    capacityLabel: "Hasta 4 personas",
    title: "Casa 2, con patio propio",
    summary: "Un dormitorio, cocina con horno y un patio propio con asador.",
    details: ["Un dormitorio con cama matrimonial y cucheta", "Cocina con horno", "Patio propio con asador"],
    photos: [
      photo("casa-2-01", "Casa 2: mesa y sillas de hierro blanco en el patio"),
      photo("casa-2-02", "Casa 2: cocina comedor con mesa redonda y puerta al patio"),
      photo("casa-2-03", "Casa 2: dormitorio con cama matrimonial y cucheta de madera"),
      photo("casa-2-04", "Casa 2: baño con ducha"),
    ],
  },
  {
    slug: "casa-3",
    name: "Casa 3",
    number: 3,
    place: "Embalse",
    color: "#4b4f93",
    ink: "#ffffff",
    capacity: 4,
    capacityLabel: "Hasta 4 personas",
    title: "Casa 3, un monoambiente práctico",
    summary: "Todo en un ambiente, con lavarropas. Va bien si venís en moto o estás de paso.",
    details: ["Monoambiente con dos cuchetas", "Lavarropas"],
    photos: [
      photo("casa-3-01", "Casa 3: la entrada, con dos sillas y la placa con el número 3"),
      photo("casa-3-02", "Casa 3: monoambiente con cucheta, mesa y heladera"),
      photo("casa-3-03", "Casa 3: cocina con mesada de acero"),
      photo("casa-3-04", "Casa 3: baño con bañera"),
    ],
  },
  {
    slug: "casa-4",
    name: "Casa 4",
    number: 4,
    place: "Embalse",
    color: "#8a1f34",
    ink: "#ffffff",
    capacity: 6,
    capacityLabel: "Hasta 6 personas",
    title: "Casa 4, amplia y para seis",
    summary: "Una habitación amplia, mesa larga para comer todos juntos y televisor.",
    details: ["Una habitación amplia con cama grande y cuchetas", "Cocina y mesa en el ambiente principal", "Televisor"],
    photos: [
      photo("portada-03", "Casa 4: el frente a dos aguas, con macetas en la puerta"),
      photo("casa-4-01", "Casa 4: ambiente principal con mesa y cocina"),
      photo("casa-4-02", "Casa 4: cama grande y cucheta con mantas bordó"),
      photo("casa-4-03", "Casa 4: baño"),
    ],
  },
  {
    slug: "casa-5",
    name: "Casa 5",
    number: 5,
    place: "Embalse",
    color: "#2f6b3c",
    ink: "#ffffff",
    capacity: 6,
    capacityLabel: "Hasta 6 personas",
    title: "Casa 5, en planta alta y con balcón",
    summary: "Dos habitaciones, piso de madera y un balcón que mira a las sierras.",
    details: ["Dos habitaciones: una con cama grande y otra con cuchetas", "Planta alta, se sube por escalera", "Balcón con vista"],
    photos: [
      photo("entorno-01", "Casa 5: vista a las sierras desde la mesa roja del balcón"),
      photo("casa-5-01", "Casa 5: cocina comedor con piso de madera y alfombra"),
      photo("casa-5-02", "Casa 5: dormitorio con cama grande"),
      photo("casa-5-03", "Casa 5: habitación con cuchetas"),
      photo("casa-5-04", "Casa 5: baño con cabina de ducha"),
      photo("portada-05", "Casa 5: el balcón bajo el cielo despejado"),
    ],
  },
  {
    slug: "dormis",
    name: "Pichirichi Dormi",
    place: "Santa Rosa de Calamuchita",
    color: "#24503a",
    ink: "#ffffff",
    capacity: 8,
    capacityLabel: "De 4 a 8 personas",
    title: "Tres casitas a 200 m del río",
    summary: "Tres casitas con cocina y baño propio, en un predio con cámaras de seguridad.",
    details: [
      "Cocina, heladera, mesas y sillas",
      "Baño privado con agua fría y caliente",
      "Asador afuera y wifi",
      "Aceptan mascotas educadas",
      "No incluye sábanas, platos ni vasos",
    ],
    photos: [photo("dormi-01", "Dos de los dormis por fuera, con su asador, entre árboles")],
  },
  {
    slug: "camping",
    name: "Camping Pichirichi",
    place: "Santa Rosa de Calamuchita",
    color: "#24503a",
    ink: "#ffffff",
    capacity: 30,
    capacityLabel: "Se cobra por persona",
    title: "Bajo los árboles, a 100 m del río",
    summary: "Para carpas, casillas y camiones. El río está cruzando la calle.",
    details: [
      "$ 8.500 por persona (diciembre de 2026)",
      "Luz y enchufes propios en cada parcela",
      "Agua caliente en los baños de 18 a 00 h",
      "Quincho amplio, mesas, bancos y asadores",
    ],
    photos: [
      photo("portada-04", "Carpas bajo la sombra de los árboles del camping"),
      photo("camping-01", "Quincho del camping, con techo de tejas y asadores"),
      photo("camping-02", "Entrada del camping, entre árboles altos"),
      photo("portada-02", "El río, cerca del camping"),
    ],
  },
];

export const houses = units.filter((u) => u.number);
export const santaRosa = units.filter((u) => !u.number);
export const unitHref = (slug: string) => `/alojamientos/${slug}`;
