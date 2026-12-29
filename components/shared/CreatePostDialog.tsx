"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type SyntheticEvent,
} from "react";
import {
  childrenMock,
  postCategoriesMock,
  type PostCategory,
} from "@/app/_data_mock";

type CreatePostForm = {
  selectedChildSlugs: string[];
  isWholeRoom: boolean;
  category: PostCategory | null;
  description: string;
};

type FieldErrors = Partial<Record<"audience" | "category" | "description", string>>;

type CreatePostDialogProps = {
  open: boolean;
  onClose: () => void;
};

const INITIAL_FORM: CreatePostForm = {
  selectedChildSlugs: [],
  isWholeRoom: false,
  category: null,
  description: "",
};

const LABEL_CLASS =
  "mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const ERROR_CLASS = "mt-[6px] text-[12px] font-bold text-[#D9583C]";

function getChipClassName(isSelected: boolean): string {
  return `rounded-full border-[1.5px] text-[14px] font-bold ${
    isSelected
      ? "border-[#3F362E] bg-[#3F362E] text-white"
      : "border-[#ECE0D0] bg-[#FFFDF9] text-[#6E6359]"
  }`;
}

export function CreatePostDialog({ open, onClose }: CreatePostDialogProps) {
  const [form, setForm] = useState<CreatePostForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const dialogRef = useRef<HTMLDialogElement>(null);

  const baseId = useId();
  const titleId = `${baseId}-title`;
  const formId = `${baseId}-form`;
  const audienceGroupId = `${baseId}-audience`;
  const audienceErrorId = `${baseId}-audience-error`;
  const categoryGroupId = `${baseId}-category`;
  const categoryErrorId = `${baseId}-category-error`;
  const descriptionId = `${baseId}-description`;
  const descriptionErrorId = `${baseId}-description-error`;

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
    setErrors({});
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

  function handleToggleWholeRoom() {
    setForm((prev) => ({
      ...prev,
      isWholeRoom: !prev.isWholeRoom,
      selectedChildSlugs: [],
    }));
  }

  function handleToggleChild(slug: string) {
    setForm((prev) => {
      const isSelected = prev.selectedChildSlugs.includes(slug);
      return {
        ...prev,
        isWholeRoom: false,
        selectedChildSlugs: isSelected
          ? prev.selectedChildSlugs.filter((childSlug) => childSlug !== slug)
          : [...prev.selectedChildSlugs, slug],
      };
    });
  }

  function handleSelectCategory(category: PostCategory) {
    setForm((prev) => ({
      ...prev,
      category: prev.category === category ? null : category,
    }));
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleDialogClick}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[580px] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)] [&::backdrop]:bg-[#3F362E]/40"
    >
      <div className="overflow-hidden rounded-[24px]">
        <header className="flex items-center justify-between gap-2 border-b border-[#ECE0D0] px-[26px] py-[20px]">
          <button
            type="button"
            onClick={handleDismiss}
            className="text-[15px] font-bold text-[#94887B] hover:underline"
          >
            Cancelar
          </button>
          <h2
            id={titleId}
            className="font-display text-[18px] font-semibold text-[#3F362E]"
          >
            Nueva publicación
          </h2>
          <button
            type="submit"
            form={formId}
            className="text-[15px] font-extrabold text-[#D9583C] hover:underline"
          >
            Publicar
          </button>
        </header>

        <div className="px-[26px] py-[24px]">
          <form id={formId} noValidate>
            <fieldset id={audienceGroupId} className="m-0 mb-[22px] border-0 p-0">
              <legend className={LABEL_CLASS}>PARA</legend>
              <div className="flex flex-wrap gap-[9px]">
                {childrenMock.map((child) => {
                  const isSelected =
                    !form.isWholeRoom &&
                    form.selectedChildSlugs.includes(child.slug);

                  return (
                    <button
                      key={child.slug}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleToggleChild(child.slug)}
                      className={`${getChipClassName(
                        isSelected,
                      )} flex items-center gap-[8px] py-[6px] pl-[6px] pr-[14px]`}
                    >
                      <span
                        className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full font-display text-[13px] font-semibold"
                        style={{
                          backgroundColor: child.avatarBg,
                          color: child.avatarFg,
                        }}
                        aria-hidden="true"
                      >
                        {child.initial}
                      </span>
                      {child.name.split(" ")[0]}
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={form.isWholeRoom}
                  onClick={handleToggleWholeRoom}
                  className={`${getChipClassName(
                    form.isWholeRoom,
                  )} px-[16px] py-[6px]`}
                >
                  Toda la sala
                </button>
              </div>
              {errors.audience && (
                <p id={audienceErrorId} className={ERROR_CLASS}>
                  {errors.audience}
                </p>
              )}
            </fieldset>

            <fieldset id={categoryGroupId} className="m-0 mb-[22px] border-0 p-0">
              <legend className={LABEL_CLASS}>TIPO</legend>
              <div className="flex flex-wrap gap-[9px]">
                {postCategoriesMock.map((option) => {
                  const isSelected = form.category === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectCategory(option.id)}
                      className={`rounded-full border-none px-[16px] py-[8px] text-[13.5px] font-extrabold ${
                        isSelected
                          ? "ring-[2px] ring-[#3F362E] ring-offset-2 ring-offset-[#FBF4EC]"
                          : ""
                      }`}
                      style={{ backgroundColor: option.bg, color: option.fg }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {errors.category && (
                <p id={categoryErrorId} className={ERROR_CLASS}>
                  {errors.category}
                </p>
              )}
            </fieldset>

            <div className="mb-[22px]">
              <label htmlFor={descriptionId} className={LABEL_CLASS}>
                DESCRIPCIÓN
              </label>
              <textarea
                id={descriptionId}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                placeholder="Contá cómo le fue hoy…"
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? descriptionErrorId : undefined
                }
                className={`min-h-[120px] w-full resize-y rounded-[14px] border-[1.5px] bg-white px-[16px] py-[14px] text-[15px] leading-[1.5] text-[#3F362E] outline-none placeholder:text-[#B6A99B] ${
                  errors.description
                    ? "border-[#D9583C]"
                    : "border-[#EADFD0] focus:border-[#F2A78E]"
                }`}
              />
              {errors.description && (
                <p id={descriptionErrorId} className={ERROR_CLASS}>
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <div className={LABEL_CLASS}>FOTOS</div>
              <div aria-hidden="true" className="flex gap-[12px]">
                <div className="flex h-[96px] w-[96px] items-center justify-center rounded-[14px] border border-[#ECE0D0] bg-[#F4ECE1] text-[#CBB89F]">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
                  </svg>
                </div>
                <div className="flex h-[96px] w-[96px] flex-col items-center justify-center gap-[6px] rounded-[14px] border-[1.5px] border-dashed border-[#DBCDBA] bg-[#F4ECE1] text-[#B0A290]">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C5503A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span className="text-[12px]">Agregar</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
