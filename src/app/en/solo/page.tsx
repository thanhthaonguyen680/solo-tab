import { LibraryView, libraryMetadata } from "@/views/LibraryView";

export const metadata = libraryMetadata("en");

export default function LibraryPage() {
  return <LibraryView lang="en" />;
}
