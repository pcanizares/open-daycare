export type NavItem = {
  label: string;
  href: string;
  icon: "home" | "children" | "notices" | "account";
  active?: boolean;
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
    { label: "Feed", href: "/", icon: "home", active: true },
    { label: "Niños", href: "/ninos", icon: "children" },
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
