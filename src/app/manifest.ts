import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MirrorGraph",
    short_name: "MirrorGraph",
    description:
      "Notice default reactions in real situations and practice one small upgrade at a time.",
    start_url: "/today",
    display: "standalone",
    background_color: "#f4f0e8",
    theme_color: "#f4f0e8",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Caught Myself",
        short_name: "Log",
        description: "Log a reflection moment in MirrorGraph",
        url: "/log?new=1",
      },
      {
        name: "Today's Rep",
        short_name: "Today",
        description: "Open today's micro-rep",
        url: "/today",
      },
    ],
  };
}
