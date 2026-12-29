"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type SyntheticEvent,
} from "react";

export type ParentRelationship = "mother" | "father" | "guardian";

export type LinkParentForm = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

export type LinkParentDraft = {
  name: string;
  email: string;
  relationship: ParentRelationship;
};

type LinkParentDialogProps = {
  open: boolean;
  onClose: () => void;
  onSend: (draft: LinkParentDraft) => void;
  childName: string;
};

const INVITE_CODE = "7K4P9";
const INVITE_EXPIRY_LABEL = "Vence en 7 días";

const INITIAL_FORM: LinkParentForm = {
  name: "",
  email: "",
  relationship: "mother",
};

const RELATIONSHIP_OPTIONS: { value: ParentRelationship; label: string }[] = [
  { value: "mother", label: "Mamá" },
  { value: "father", label: "Papá" },
  { value: "guardian", label: "Tutor/a" },
];

const LABEL_CLASS =
  "mb-[8px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const INPUT_CLASS =
  "w-full rounded-[14px] border border-[#EADFD0] bg-[#fff] px-[16px] py-[13px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B] focus:border-[#F2A78E]";

function getFirstName(childName: string): string {
  return childName.trim().split(/\s+/)[0] ?? childName;
}

export function LinkParentDialog({
  open,
  onClose,
  childName,
}: LinkParentDialogProps) {
  const [form, setForm] = useState<LinkParentForm>(INITIAL_FORM);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const baseId = useId();
  const titleId = `${baseId}-title`;
  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // With cacheComponents, Activity hides pages instead of unmounting them.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  function resetForm() {
    setForm(INITIAL_FORM);
  }

  function handleDismiss() {
    resetForm();
    onClose();
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    handleDismiss();
  }

  function handleDialogClick(event: ReactMouseEvent<HTMLDialogElement>) {
    if (event.target === dialogRef.current) {
      handleDismiss();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleDialogClick}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[480px] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)] [&::backdrop]:bg-[#3F362E]/40"
    >
      <div className="overflow-hidden rounded-[24px]">
        <header className="flex items-center justify-between gap-2 border-b border-[#ECE0D0] px-[26px] py-[20px]">
          <div>
            <h2
              id={titleId}
              className="font-display text-[18px] font-semibold text-[#3F362E]"
            >
              Vincular padre
            </h2>
            <p className="mt-[2px] text-[13px] text-[#A89A8B]">
              a {childName}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Cerrar"
            className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] bg-[#F0E6D8] text-[#94887B]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="px-[26px] pb-[26px] pt-[22px]">
          <div className="mb-[20px] flex gap-[11px] rounded-[14px] bg-[#E3ECFB] px-[16px] py-[13px]">
            <svg
              className="mt-[1px] flex-none"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#4E72C8"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <span className="text-[13.5px] leading-[1.45] text-[#3F5694]">
              Le enviaremos un correo con un código para que active su cuenta.
              Solo verá el feed de {getFirstName(childName)}.
            </span>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-[18px]">
              <label htmlFor={nameId} className={LABEL_CLASS}>
                NOMBRE DEL PADRE/MADRE
              </label>
              <input
                id={nameId}
                type="text"
                autoComplete="name"
                placeholder="Ej. Diego Fernández"
                aria-required="true"
                value={form.name}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, name: event.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="mb-[18px]">
              <label htmlFor={emailId} className={LABEL_CLASS}>
                EMAIL
              </label>
              <input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="correo@ejemplo.com"
                aria-required="true"
                value={form.email}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, email: event.target.value }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <fieldset className="mb-[20px] border-0 p-0">
              <legend className={LABEL_CLASS}>PARENTESCO</legend>
              <div className="flex gap-[9px]">
                {RELATIONSHIP_OPTIONS.map((option) => {
                  const isSelected = form.relationship === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          relationship: option.value,
                        }))
                      }
                      className={`flex-1 rounded-[999px] border-[1.5px] px-2 py-[11px] text-[14px] font-extrabold ${
                        isSelected
                          ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                          : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mb-[20px] rounded-[16px] border-[1.5px] border-dashed border-[#E6D08A] bg-[#FBF1D6] px-[18px] py-[18px] text-center">
              <div className="mb-[8px] text-[12px] font-extrabold tracking-[0.7px] text-[#A88526]">
                CÓDIGO DE INVITACIÓN
              </div>
              <div className="font-display text-[34px] font-semibold tracking-[7px] text-[#8A7234]">
                {INVITE_CODE}
              </div>
              <div className="mt-[6px] text-[13px] text-[#A88526]">
                {INVITE_EXPIRY_LABEL}
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-gradient-to-b from-[#F4977E] to-[#EE8164] px-4 py-[14px] text-[15.5px] font-extrabold text-white shadow-[0_10px_22px_-8px_rgba(238,129,100,.7)]"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 2-7 20-4-9-9-4z" />
                <path d="M22 2 11 13" />
              </svg>
              Enviar invitación
            </button>
          </form>
        </div>
      </div>
    </dialog>
  );
}
