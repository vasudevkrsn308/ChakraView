import type { Metadata } from "next";
import { DocPage } from "@/components/site/doc-page";
import { docFor } from "@/content/legal";
import { langOf } from "@/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const doc = docFor(await langOf(params), "about");
  return { title: doc.metaTitle, description: doc.metaDescription };
}

export default async function Page({ params }: PageProps<"/[lang]/about">) {
  return <DocPage doc={docFor(await langOf(params), "about")} />;
}
