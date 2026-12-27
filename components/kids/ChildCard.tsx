import Link from "next/link";
import type { Child } from "@/app/_data_mock";

function getParentCountLabel(parentCount: number): string {
  if (parentCount === 0) return "sin padres vinculados";
  if (parentCount === 1) return "1 padre vinculado";
  return `${parentCount} padres vinculados`;
}

export function ChildCard({ child }: { child: Child }) {
  const subtitle = `${child.age} años · ${getParentCountLabel(child.parents.length)}`;
  const hasParents = child.parents.length > 0;

  return (
    <Link
      href={`/kids/${child.slug}`}
      className="flex min-w-0 items-center gap-[14px] rounded-[18px] border border-[#ECE0D0] bg-[#FFFDF9] p-4 shadow-[0_4px_14px_-12px_rgba(120,90,60,.5)] transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#F2A78E]"
    >
      <div
        className="flex h-12 w-12 flex-none items-center justify-center rounded-full font-display text-[19px] font-semibold"
        style={{ backgroundColor: child.avatarBg, color: child.avatarFg }}
      >
        {child.initial}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-[16px] font-semibold text-[#3F362E]">
          {child.name}
        </div>
        <div className="text-[13px] text-[#A89A8B]">{subtitle}</div>
      </div>

      {!hasParents ? (
        <span className="flex-none rounded-full bg-[#F9D2DE] px-[9px] py-[5px] text-[11px] font-extrabold text-[#C56486]">
          VINCULAR
        </span>
      ) : child.allergyLabel ? (
        <span className="flex-none rounded-full bg-[#FBD8CC] px-[9px] py-[5px] text-[11px] font-extrabold text-[#D9684A]">
          {child.allergyLabel}
        </span>
      ) : (
        <svg
          className="flex-none"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#CBB89F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      )}
    </Link>
  );
}
