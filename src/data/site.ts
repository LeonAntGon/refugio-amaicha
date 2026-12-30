const whatsapp = "5493571329142";

export const site = {
  name: "Refugio Amaicha",
  /** Sin barra final. Si cambia el dominio, se cambia acá (o con NEXT_PUBLIC_SITE_URL) y se vuelve a desplegar. */
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://refugio-amaicha.leotuc.workers.dev",
  description:
    "Cinco casas equipadas en pleno centro de Embalse, Córdoba, a tres cuadras del lago. Cocina, cochera techada, wifi y asador. Aceptamos mascotas.",
  street: "Cacique Tiqui 41, Barrio Comercial",
  city: "X5856 Embalse, Córdoba",
  geo: { lat: -32.2062163, lng: -64.4021074 },
  mapsHref: "https://www.google.com/maps/place/Refugio+Amaicha/@-32.2062163,-64.4021074,17z",
  instagramHref: "https://www.instagram.com/refugioamaicha/",
  email: "refugioamaicha.hospedaje@gmail.com",
  whatsapp,
  whatsappLabel: "+54 9 3571 32-9142",
  checkIn: "12:30",
  checkOut: "10:00",
  rating: { value: "4,7", count: 79 },
  nav: [
    { href: "/#casas", label: "Las casas" },
    { href: "/#cerca", label: "Qué hay cerca" },
    { href: "/#santa-rosa", label: "Camping y dormis" },
    { href: "/#como-llegar", label: "Cómo llegar" },
  ],
};

export const contactHref = (message: string, numero = whatsapp) => `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
