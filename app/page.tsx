import DirectoryApp, { type Resource } from "./directory-app";
import resources from "@/data/resources.json";

export default function Home() {
  return <DirectoryApp resources={resources as Resource[]} />;
}
