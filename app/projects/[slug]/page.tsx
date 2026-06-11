import { ProjectPageClient } from "@/components/ProjectPageClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default function ProjectPage({ params }: { params: { slug: string } }) {
  return <ProjectPageClient slug={params.slug} />;
}
