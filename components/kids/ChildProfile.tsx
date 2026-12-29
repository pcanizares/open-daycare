"use client";

import { useState } from "react";
import Link from "next/link";
import type { Child, ParentRelation, ParentStatus } from "@/app/_data_mock";
import {
  LinkParentDialog,
  type LinkParentDraft,
  type ParentRelationship,
} from "@/components/kids/LinkParentDialog";

const draftRelationshipLabels: Record<ParentRelationship, string> = {
  mother: "Mamá",
  father: "Papá",
  guardian: "Tutor/a",
};

const relationLabels: Record<ParentRelation, string> = {
  mother: "Mamá",
  father: "Papá",
};

const statusPresentation: Record<
  ParentStatus,
  { line: string; badge: string; badgeBg: string; badgeFg: string }
> = {
  active: {
    line: "activa",
    badge: "ACTIVA",
    badgeBg: "#CFEBD8",
    badgeFg: "#3E9B6C",
  },
  pending: {
    line: "invitación enviada",
    badge: "PENDIENTE",
    badgeBg: "#F7E7A6",
    badgeFg: "#9A7B1E",
  },
};

export function ChildProfile({ child }: { child: Child }) {
  const parentListId = `parents-${child.slug}`;
  const [isLinkParentOpen, setIsLinkParentOpen] = useState(false);
  const [sentInvite, setSentInvite] = useState<LinkParentDraft | null>(null);

  function handleOpenLinkParent() {
    setSentInvite(null);
    setIsLinkParentOpen(true);
  }

  return (
    <>
      {sentInvite && (
        <div
          role="status"
          className="mb-5 flex items-start justify-between gap-3 rounded-[16px] border border-[#9FB8EC] bg-[#E3ECFB] px-[18px] py-[15px]"
        >
          <div className="min-w-0">
            <div className="text-[15px] font-extrabold text-[#3F5694]">
              Invitación preparada para {sentInvite.name}
            </div>
            <p className="mt-[3px] text-[13.5px] text-[#3F5694]">
              {sentInvite.email} · {draftRelationshipLabels[sentInvite.relationship]}
            </p>
            <p className="mt-[6px] text-[13px] font-bold leading-[1.45] text-[#3F5694]">
              Esta invitación no se envía ni se guarda porque no hay base de datos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSentInvite(null)}
            className="flex-none rounded-[10px] bg-[#CCD8F4] px-3 py-[7px] text-[13px] font-extrabold text-[#4E72C8]"
          >
            Cerrar
          </button>
        </div>
      )}

      <Link
        href="/kids"
        className="mb-5 inline-flex text-[14px] font-bold"
      >
        <span className="flex items-center gap-[7px] text-[#94887B]">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Volver a Niños
        </span>
      </Link>

      <div className="flex flex-col gap-[26px] lg:flex-row lg:flex-wrap lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-[18px]">
          <div className="flex flex-wrap items-center gap-[18px]">
            <div
              className="flex h-[84px] w-[84px] flex-none items-center justify-center rounded-full font-display text-[34px] font-semibold"
              style={{ backgroundColor: child.avatarBg, color: child.avatarFg }}
            >
              {child.initial}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="m-0 font-display text-[28px] font-semibold text-[#3F362E] xl:whitespace-nowrap">
                {child.name}
              </h1>
              <p className="m-0 mt-[3px] text-[15px] text-[#94887B]">
                {child.age} años · Sala {child.room}
              </p>
            </div>
            <Link
              href={`/kids/${child.slug}/edit`}
              className="flex-none rounded-[12px] border-[1.5px] border-[#ECE0D0] bg-[#FFFDF9] px-4 py-[9px] text-[14px] font-bold"
            >
              <span className="text-[#6E6359]">Editar</span>
            </Link>
          </div>

          {child.allergyNotes && (
            <div className="flex gap-[14px] rounded-[16px] bg-[#FBDAD6] px-[18px] py-4">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-[11px] bg-[#F4A8A0]">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
                  <path d="M12 9v4M12 17h.01" />
                </svg>
              </div>
              <div>
                <div className="mb-[2px] text-[15px] font-extrabold text-[#C5413A]">
                  Alergias y notas
                </div>
                <div className="text-[14.5px] leading-[1.5] text-[#B25249]">
                  {child.allergyNotes}
                </div>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-[16px] border border-[#ECE0D0] bg-[#FFFDF9]">
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-[#F0E6D8] px-[18px] py-[15px]">
              <span className="text-[14.5px] text-[#94887B]">
                Fecha de nacimiento
              </span>
              <span className="text-[14.5px] font-extrabold text-[#3F362E]">
                {child.birthDate}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-[#F0E6D8] px-[18px] py-[15px]">
              <span className="text-[14.5px] text-[#94887B]">Sala</span>
              <span className="text-[14.5px] font-extrabold text-[#3F362E]">
                {child.room}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 px-[18px] py-[15px]">
              <span className="text-[14.5px] text-[#94887B]">Ingreso</span>
              <span className="text-[14.5px] font-extrabold text-[#3F362E]">
                {child.joinedAt}
              </span>
            </div>
          </div>
        </div>

        <div className="flex w-full flex-none flex-col gap-[14px] lg:w-[300px]">
          <Link
            href={`/kids/${child.slug}/summary`}
            className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-[#3F362E] p-[13px] text-[15px] font-extrabold text-white"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
            <span className="text-white">Resumen del día</span>
          </Link>

          <div
            aria-labelledby={parentListId}
            className="rounded-[16px] border border-[#ECE0D0] bg-[#FFFDF9] px-[18px] py-4"
          >
            <div
              id={parentListId}
              className="mb-[14px] text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]"
            >
              PADRES VINCULADOS
            </div>

            <div className="flex flex-col gap-[14px]">
              {child.parents.length === 0 ? (
                <p className="m-0 text-[14px] text-[#A89A8B]">
                  Todavía no hay padres vinculados.
                </p>
              ) : (
                child.parents.map((parent) => {
                  const status = statusPresentation[parent.status];

                  return (
                    <div
                      key={parent.name}
                      className="flex items-center gap-3"
                    >
                      <div
                        className="flex h-10 w-10 flex-none items-center justify-center rounded-full font-display text-[16px] font-semibold text-white"
                        style={{ backgroundColor: parent.avatarBg }}
                      >
                        {parent.initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] font-extrabold text-[#3F362E]">
                          {parent.name}
                        </div>
                        <div className="text-[12.5px] text-[#A89A8B]">
                          {relationLabels[parent.relation]} · {status.line}
                        </div>
                      </div>
                      <span
                        className="flex-none rounded-full px-[9px] py-1 text-[10.5px] font-extrabold"
                        style={{
                          backgroundColor: status.badgeBg,
                          color: status.badgeFg,
                        }}
                      >
                        {status.badge}
                      </span>
                    </div>
                  );
                })
              )}

              <button
                type="button"
                onClick={handleOpenLinkParent}
                className="flex items-center gap-3 pt-2"
              >
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-[#B0A290]">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
                <span className="text-[14.5px] font-extrabold text-[#C5503A]">
                  Vincular otro padre
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <LinkParentDialog
        open={isLinkParentOpen}
        onClose={() => setIsLinkParentOpen(false)}
        onSend={(draft) => setSentInvite(draft)}
        childName={child.name}
      />
    </>
  );
}
