import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TOOL_SLUGS, type ToolSlug } from "@/lib/schema";
import { ToolPage } from "@/components/ToolPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_SLUGS.map((slug) => ({ slug }));
}

export const metadata: Metadata = { title: "Alat" };

export default async function Page({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  if (!(TOOL_SLUGS as readonly string[]).includes(slug)) notFound();
  return <ToolPage slug={slug as ToolSlug} />;
}
