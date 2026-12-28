import { BugBeetle, Cookie } from "@phosphor-icons/react/dist/ssr";

/** Browser games hosted on their own Foundation Labs subdomains. */
export const games = [
  {
    name: "Beetledown",
    href: "https://beetledown.foundationlabs.dev",
    icon: BugBeetle,
    description: "A burrowing duel for one or two players, locally or online.",
    brickClassName:
      "bg-[#2a1d36] hover:bg-[#3c2a4d] dark:bg-[#3e2b52] dark:hover:bg-[#52396b]",
    accentClassName: "text-[#ff8f3a] dark:text-[#ff9f54]",
    descriptionClassName: "text-[#d9cde3] dark:text-[#e2d8eb]",
  },
  {
    name: "The Great Gingerbread Race",
    href: "https://gingerbread-race.foundationlabs.dev",
    icon: Cookie,
    description:
      "Pick a princess and race through the candy forest to the gingerbread house.",
    brickClassName:
      "bg-[#7a2159] hover:bg-[#962b6e] dark:bg-[#962b6e] dark:hover:bg-[#a8307b]",
    accentClassName: "text-[#ff9cc6] dark:text-[#ffb3d4]",
    descriptionClassName: "text-[#ffd6e8] dark:text-[#ffeaf3]",
  },
] as const;

export type Game = (typeof games)[number];
