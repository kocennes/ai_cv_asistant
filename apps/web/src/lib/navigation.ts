import type { Route } from "next";

export type AppNavItem = {
  href: Route;
  label: string;
  description: string;
};

export const appNavigation: AppNavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Analizler, kota ve siradaki aksiyonlar",
  },
  {
    href: "/cv",
    label: "CV",
    description: "CV yukleme, surumler ve analizler",
  },
  {
    href: "/jobs",
    label: "Jobs",
    description: "Ilan eslesmesi ve basvuru hazirligi",
  },
  {
    href: "/roadmap",
    label: "Roadmap",
    description: "Skill gap ve ogrenme plani",
  },
  {
    href: "/interview",
    label: "Interview",
    description: "Mock mulakat ve feedback",
  },
];
