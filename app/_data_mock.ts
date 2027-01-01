export type NavItem = {
  label: string;
  href: string;
  icon: "home" | "children" | "notices" | "account";
};

export type CurrentUser = {
  name: string;
  initial: string;
  role: string;
  room: string;
  avatarColor: string;
};

export type PostType = "achievement" | "activity" | "announcement";

export type FeedPost = {
  id: string;
  type: PostType;
  author: {
    name: string;
    initial: string;
    avatarBg: string;
    avatarFg: string;
    icon?: "megaphone";
  };
  meta: string;
  audience: string;
  body: string;
  photo?: { label: string; href: string };
  likes: number;
  comments: number;
  detailHref: string;
  editHref: string;
};

export type FeedMock = {
  roomLabel: string;
  greeting: string;
  summary: string;
  sectionLabel: string;
  currentUser: CurrentUser;
  nav: NavItem[];
  posts: FeedPost[];
};

export const feedMock: FeedMock = {
  roomLabel: "GUARDERÍA · SALA SOLES",
  greeting: "Buenas, Caro",
  summary: "12 niños · martes 17 jun",
  sectionLabel: "PUBLICADO HOY",
  currentUser: {
    name: "Caro Giménez",
    initial: "C",
    role: "Maestra · Soles",
    room: "Sala Soles",
    avatarColor: "#F2937A",
  },
  nav: [
    { label: "Feed", href: "/", icon: "home" },
    { label: "Niños", href: "/kids", icon: "children" },
    { label: "Avisos", href: "/avisos", icon: "notices" },
    { label: "Mi cuenta", href: "/mi-cuenta", icon: "account" },
  ],
  posts: [
    {
      id: "1",
      type: "achievement",
      author: {
        name: "Mateo",
        initial: "M",
        avatarBg: "#A9D9E8",
        avatarFg: "#1F7A93",
      },
      meta: "14:20 · publicado por vos",
      audience: "Para: familia de Mateo",
      body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
      likes: 3,
      comments: 1,
      detailHref: "/publicaciones/1",
      editHref: "/publicaciones/nueva",
    },
    {
      id: "2",
      type: "activity",
      author: {
        name: "Mateo",
        initial: "M",
        avatarBg: "#A9D9E8",
        avatarFg: "#1F7A93",
      },
      meta: "09:40 · publicado por vos",
      audience: "Para: familia de Mateo",
      body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
      photo: {
        label: "Foto · pintando con témperas",
        href: "/publicaciones/1/foto",
      },
      likes: 5,
      comments: 2,
      detailHref: "/publicaciones/1",
      editHref: "/publicaciones/nueva",
    },
    {
      id: "3",
      type: "announcement",
      author: {
        name: "Anuncio general",
        initial: "",
        avatarBg: "#CCD8F4",
        avatarFg: "#4E72C8",
        icon: "megaphone",
      },
      meta: "07:50 · publicado por vos",
      audience: "Para: toda la sala",
      body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
      likes: 8,
      comments: 0,
      detailHref: "/publicaciones/1",
      editHref: "/publicaciones/nueva",
    },
  ],
};

export type ParentStatus = "active" | "pending";

export type ParentRelation = "mother" | "father";

export type ParentLink = {
  name: string;
  initial: string;
  avatarBg: string;
  relation: ParentRelation;
  status: ParentStatus;
};

export type Child = {
  slug: string;
  name: string;
  initial: string;
  avatarBg: string;
  avatarFg: string;
  age: number;
  room: string;
  birthDate: string;
  joinedAt: string;
  allergyLabel?: string;
  allergyNotes?: string;
  parents: ParentLink[];
};

export const childrenMock: Child[] = [
  {
    slug: "mateo-fernandez",
    name: "Mateo Fernández",
    initial: "M",
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    age: 3,
    room: "Soles",
    birthDate: "12 mar 2022",
    joinedAt: "feb 2025",
    allergyLabel: "MANÍ",
    allergyNotes:
      "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
    parents: [
      {
        name: "Lucía Fernández",
        initial: "L",
        avatarBg: "#C9B6E8",
        relation: "mother",
        status: "active",
      },
      {
        name: "Diego Fernández",
        initial: "D",
        avatarBg: "#A9C7E8",
        relation: "father",
        status: "pending",
      },
    ],
  },
  {
    slug: "sofia-mendez",
    name: "Sofía Méndez",
    initial: "S",
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    age: 2,
    room: "Soles",
    birthDate: "4 may 2023",
    joinedAt: "mar 2025",
    parents: [
      {
        name: "Camila Méndez",
        initial: "C",
        avatarBg: "#F4B8CC",
        relation: "mother",
        status: "active",
      },
    ],
  },
  {
    slug: "benjamin-ruiz",
    name: "Benjamín Ruiz",
    initial: "B",
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    age: 3,
    room: "Soles",
    birthDate: "21 ene 2022",
    joinedAt: "feb 2024",
    parents: [
      {
        name: "Martín Ruiz",
        initial: "M",
        avatarBg: "#A9C7E8",
        relation: "father",
        status: "active",
      },
      {
        name: "Paula Giménez",
        initial: "P",
        avatarBg: "#C9B6E8",
        relation: "mother",
        status: "active",
      },
    ],
  },
  {
    slug: "valentina-soto",
    name: "Valentina Soto",
    initial: "V",
    avatarBg: "#F4DC8E",
    avatarFg: "#9A7B1E",
    age: 2,
    room: "Soles",
    birthDate: "9 sep 2022",
    joinedAt: "abr 2025",
    parents: [],
  },
  {
    slug: "tomas-diaz",
    name: "Tomás Díaz",
    initial: "T",
    avatarBg: "#C9B6E8",
    avatarFg: "#7B5FC0",
    age: 3,
    room: "Soles",
    birthDate: "17 nov 2021",
    joinedAt: "feb 2025",
    allergyLabel: "LACTOSA",
    allergyNotes: "Intolerancia a la lactosa. Usar leche sin lactosa.",
    parents: [
      {
        name: "Andrés Díaz",
        initial: "A",
        avatarBg: "#A9C7E8",
        relation: "father",
        status: "active",
      },
    ],
  },
  {
    slug: "emma-castro",
    name: "Emma Castro",
    initial: "E",
    avatarBg: "#F4B8CC",
    avatarFg: "#C44A7A",
    age: 2,
    room: "Soles",
    birthDate: "2 feb 2023",
    joinedAt: "mar 2025",
    parents: [
      {
        name: "Julia Castro",
        initial: "J",
        avatarBg: "#C9B6E8",
        relation: "mother",
        status: "active",
      },
    ],
  },
  {
    slug: "lucas-romero",
    name: "Lucas Romero",
    initial: "L",
    avatarBg: "#A9D9E8",
    avatarFg: "#1F7A93",
    age: 3,
    room: "Soles",
    birthDate: "30 jul 2021",
    joinedAt: "ene 2025",
    parents: [
      {
        name: "Nicolás Romero",
        initial: "N",
        avatarBg: "#A9C7E8",
        relation: "father",
        status: "active",
      },
    ],
  },
  {
    slug: "olivia-vega",
    name: "Olivia Vega",
    initial: "O",
    avatarBg: "#B9DEC4",
    avatarFg: "#3E8B62",
    age: 2,
    room: "Soles",
    birthDate: "28 ago 2022",
    joinedAt: "abr 2025",
    parents: [
      {
        name: "Florencia Vega",
        initial: "F",
        avatarBg: "#F4B8CC",
        relation: "mother",
        status: "active",
      },
    ],
  },
];

export type RoomOption = {
  id: string;
  name: string;
};

export const roomsMock: RoomOption[] = [
  { id: "soles", name: "Soles" },
  { id: "lunas", name: "Lunas" },
  { id: "estrellas", name: "Estrellas" },
  { id: "arcoiris", name: "Arcoíris" },
];

// UI-only categories for the new post dialog; they do not map to FeedPost["type"].
export type PostCategory =
  | "food"
  | "nap"
  | "activity"
  | "achievement"
  | "encouragement"
  | "photo"
  | "announcement";

export type PostCategoryOption = {
  id: PostCategory;
  label: string;
  bg: string;
  fg: string;
};

export const postCategoriesMock: PostCategoryOption[] = [
  { id: "food", label: "Comida", bg: "#9A7B1E", fg: "#fff" },
  { id: "nap", label: "Siesta", bg: "#E7DCF6", fg: "#7B5FC0" },
  { id: "activity", label: "Actividad", bg: "#2E89A6", fg: "#fff" },
  { id: "achievement", label: "Logro", bg: "#CFEBD8", fg: "#3E9B6C" },
  { id: "encouragement", label: "Ánimo", bg: "#F9D2DE", fg: "#C56486" },
  { id: "photo", label: "Foto", bg: "#FBD8CC", fg: "#D9684A" },
  { id: "announcement", label: "Anuncio", bg: "#CCD8F4", fg: "#4E72C8" },
];
