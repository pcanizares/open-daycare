import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { childrenMock, feedMock } from "@/app/_data_mock";
import { ChildProfile } from "@/components/kids/ChildProfile";
import { AppShell } from "@/components/shared/AppShell";

type ChildPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return childrenMock.map((child) => ({ slug: child.slug }));
}

export async function generateMetadata({
  params,
}: ChildPageProps): Promise<Metadata> {
  const { slug } = await params;
  const child = childrenMock.find((item) => item.slug === slug);

  if (!child) {
    return { title: "Niño no encontrado · OpenDayCare" };
  }

  return { title: `${child.name} · OpenDayCare` };
}

export default async function ChildPage({ params }: ChildPageProps) {
  const { slug } = await params;
  const child = childrenMock.find((item) => item.slug === slug);

  if (!child) notFound();

  return (
    <AppShell user={feedMock.currentUser} nav={feedMock.nav}>
      <div className="mx-auto w-full max-w-[820px] px-4 py-6 pb-20 sm:px-6 lg:px-10 lg:py-[34px] lg:pb-20">
        <ChildProfile child={child} />
      </div>
    </AppShell>
  );
}
