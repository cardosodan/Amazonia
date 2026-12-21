import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** Site compartilhado só com amigos: pede aos buscadores para não indexar nada. */
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", disallow: "/" }] };
}
