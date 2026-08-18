import DirectoryApp, { type Resource } from "./directory-app";
import resources from "@/data/resources.json";

// The directory is entirely driven by checked-in JSON and can be rendered at
// build time. This declaration lets the S3 export emit index.html.
export const dynamic = "force-static";

export default function Home() {
  return <DirectoryApp resources={resources as Resource[]} />;
}
