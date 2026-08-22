import { ResumeBuilderClient } from "@/components/builder/ResumeBuilderClient";

export default async function BuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ResumeBuilderClient id={id} />;
}
