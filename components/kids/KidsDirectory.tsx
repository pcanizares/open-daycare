"use client";

import { useState } from "react";
import type { Child } from "@/app/_data_mock";
import { AddChildDialog, type ValidatedChildDraft } from "./AddChildDialog";
import { ChildCard } from "./ChildCard";

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function KidsDirectory({ children }: { children: Child[] }) {
  const [query, setQuery] = useState("");
  const [isAddChildOpen, setIsAddChildOpen] = useState(false);
  const [savedChild, setSavedChild] = useState<ValidatedChildDraft | null>(
    null,
  );

  function handleOpenDialog() {
    setSavedChild(null);
    setIsAddChildOpen(true);
  }

  function handleCloseDialog() {
    setIsAddChildOpen(false);
  }

  function handleSaveChild(draft: ValidatedChildDraft) {
    setSavedChild(draft);
    setIsAddChildOpen(false);
  }

  const normalizedQuery = normalizeSearchText(query.trim());
  const filteredChildren = normalizedQuery
    ? children.filter((child) =>
        normalizeSearchText(child.name).includes(normalizedQuery),
      )
    : children;
  const countLabel = `${filteredChildren.length} ${
    filteredChildren.length === 1 ? "niño" : "niños"
  }`;

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 py-6 pb-20 sm:px-6 lg:px-10 lg:py-[34px] lg:pb-20">
      <div className="mb-[22px] flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-[#D9583C]">
            GESTIÓN
          </div>
          <h1 className="m-0 font-display text-[30px] font-semibold text-[#3F362E]">
            Niños
          </h1>
        </div>
        <button
          type="button"
          onClick={handleOpenDialog}
          className="flex items-center gap-2 rounded-[14px] bg-[linear-gradient(180deg,#F4977E,#EE8164)] px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(238,129,100,.7)]"
        >
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span className="text-white">Agregar niño</span>
        </button>
      </div>

      {savedChild && (
        <div
          role="status"
          className="mb-[18px] flex items-start justify-between gap-4 rounded-[16px] border border-[#DCEFE0] bg-[#F3FAF4] px-4 py-3"
        >
          <p className="m-0 text-[14px] leading-[1.5] text-[#4E6A53]">
            <span className="font-extrabold text-[#3E6A4A]">
              {savedChild.name}
            </span>{" "}
            se cargó correctamente. Este alta todavía no se guarda porque no hay
            base de datos.
          </p>
          <button
            type="button"
            onClick={() => setSavedChild(null)}
            className="flex-none text-[13px] font-extrabold text-[#5E7A63] hover:underline"
            aria-label="Cerrar confirmación"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="mb-[22px] flex items-center gap-[11px] rounded-[14px] border border-[#ECE0D0] bg-[#FFFDF9] px-4 py-3">
        <svg
          className="flex-none"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#B0A290"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar niño…"
          aria-label="Buscar niño"
          className="min-w-0 flex-1 border-none bg-transparent text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]"
        />
      </div>

      <div className="mb-[14px] flex items-center gap-3">
        <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#3F362E]">
          SALA SOLES
        </span>
        <span className="text-[13px] text-[#A89A8B]">{countLabel}</span>
        <span className="h-px flex-1 bg-[#E7DAC8]" />
      </div>

      {filteredChildren.length > 0 ? (
        <div className="grid grid-cols-1 gap-[14px] lg:grid-cols-2">
          {filteredChildren.map((child) => (
            <ChildCard key={child.slug} child={child} />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-dashed border-[#DBCDBA] bg-[#FFFDF9] px-4 py-10 text-center">
          <p className="m-0 font-display text-[18px] font-semibold text-[#3F362E]">
            Sin resultados
          </p>
          <p className="mt-1 text-[14px] text-[#A89A8B]">
            Probá con otro nombre.
          </p>
        </div>
      )}

      <AddChildDialog
        open={isAddChildOpen}
        onClose={handleCloseDialog}
        onSave={handleSaveChild}
      />
    </div>
  );
}
