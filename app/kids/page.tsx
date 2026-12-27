import type { Metadata } from "next";
import { childrenMock, feedMock } from "@/app/_data_mock";
import { KidsDirectory } from "@/components/kids/KidsDirectory";
import { AppShell } from "@/components/shared/AppShell";

export const metadata: Metadata = {
  title: "Niños · OpenDayCare",
};

export default function KidsPage() {
  return (
    <AppShell user={feedMock.currentUser} nav={feedMock.nav}>
      <KidsDirectory>{childrenMock}</KidsDirectory>
    </AppShell>
  );
}
