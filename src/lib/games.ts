import { BugBeetle, Cookie } from "@phosphor-icons/react/dist/ssr";

/** Browser games hosted on their own Foundation Labs subdomains. */
export const games = [
  {
    name: "Beetledown",
    href: "https://beetledown.foundationlabs.dev",
    icon: BugBeetle,
    description: "A burrowing duel for one or two players, locally or online.",
  },
  {
    name: "The Great Gingerbread Race",
    href: "https://gingerbread-race.foundationlabs.dev",
    icon: Cookie,
    description:
      "Pick a princess and race through the candy forest to the gingerbread house.",
  },
] as const;

export type Game = (typeof games)[number];
