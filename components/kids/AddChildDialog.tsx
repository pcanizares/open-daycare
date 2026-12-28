"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type SyntheticEvent,
} from "react";
import { roomsMock } from "@/app/_data_mock";

export type AddChildForm = {
  name: string;
  birthDate: string;
  roomId: string;
  allergies: string;
  medicalNotes: string;
};

export type ValidatedChildDraft = {
  name: string;
  birthDate: string;
  roomName: string;
  allergies: string;
  medicalNotes: string;
};

type FieldName = "name" | "birthDate" | "roomId";
type FieldErrors = Partial<Record<FieldName, string>>;

type AddChildDialogProps = {
  open: boolean;
  onClose: () => void;
  onSave: (draft: ValidatedChildDraft) => void;
};

const INITIAL_FORM: AddChildForm = {
  name: "",
  birthDate: "",
  roomId: "",
  allergies: "",
  medicalNotes: "",
};

const FIELD_ORDER: FieldName[] = ["name", "birthDate", "roomId"];

const INPUT_CLASS =
  "w-full rounded-[14px] border bg-[#fff] px-[16px] py-[13px] text-[15px] text-[#3F362E] outline-none placeholder:text-[#B6A99B]";

function getInputClassName(hasError: boolean): string {
  return `${INPUT_CLASS} ${
    hasError ? "border-[#D9583C]" : "border-[#EADFD0] focus:border-[#F2A78E]"
  }`;
}

const LABEL_CLASS =
  "mb-[8px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";

const ERROR_CLASS = "mt-[6px] text-[12px] font-bold text-[#D9583C]";

function formatBirthDateInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseLocalBirthDate(value: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function validateForm(form: AddChildForm): FieldErrors {
  const nextErrors: FieldErrors = {};

  if (!form.name.trim()) {
    nextErrors.name = "Ingresá el nombre completo";
  }

  if (!form.birthDate) {
    nextErrors.birthDate = "Ingresá la fecha de nacimiento";
  } else {
    const parsedDate = parseLocalBirthDate(form.birthDate);
    if (!parsedDate) {
      nextErrors.birthDate = "Ingresá una fecha válida (dd/mm/aaaa)";
    } else {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (parsedDate > today) {
        nextErrors.birthDate = "La fecha de nacimiento no puede ser futura";
      }
    }
  }

  if (!roomsMock.some((room) => room.id === form.roomId)) {
    nextErrors.roomId = "Seleccioná una sala";
  }

  return nextErrors;
}

export function AddChildDialog({
  open,
  onClose,
  onSave,
}: AddChildDialogProps) {
  const [form, setForm] = useState<AddChildForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const birthDateInputRef = useRef<HTMLInputElement>(null);
  const roomSelectRef = useRef<HTMLSelectElement>(null);

  const baseId = useId();
  const titleId = `${baseId}-title`;
  const formId = `${baseId}-form`;
  const nameId = `${baseId}-name`;
  const nameErrorId = `${baseId}-name-error`;
  const birthDateId = `${baseId}-birth-date`;
  const birthDateErrorId = `${baseId}-birth-date-error`;
  const roomId = `${baseId}-room`;
  const roomErrorId = `${baseId}-room-error`;
  const allergiesId = `${baseId}-allergies`;
  const medicalNotesId = `${baseId}-medical-notes`;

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

  function clearFieldError(field: FieldName) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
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

  function handleBirthDateChange(event: ChangeEvent<HTMLInputElement>) {
    clearFieldError("birthDate");
    setForm((prev) => ({
      ...prev,
      birthDate: formatBirthDateInput(event.target.value),
    }));
  }

  function focusFirstError(field: FieldName) {
    if (field === "name") nameInputRef.current?.focus();
    else if (field === "birthDate") birthDateInputRef.current?.focus();
    else roomSelectRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalidField) {
      focusFirstError(firstInvalidField);
      return;
    }

    const selectedRoom = roomsMock.find((room) => room.id === form.roomId);
    if (!selectedRoom) return;

    onSave({
      name: form.name.trim(),
      birthDate: form.birthDate,
      roomName: selectedRoom.name,
      allergies: form.allergies.trim(),
      medicalNotes: form.medicalNotes.trim(),
    });
    resetForm();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClick={handleDialogClick}
      className="m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[520px] overflow-y-auto rounded-[24px] border border-[#ECE0D0] bg-[#FBF4EC] p-0 text-[#3F362E] shadow-[0_20px_50px_-24px_rgba(63,54,46,.35)] [&::backdrop]:bg-[#3F362E]/40"
    >
      <div className="overflow-hidden rounded-[24px]">
        <header className="flex items-center justify-between gap-2 border-b border-[#ECE0D0] px-[26px] py-[20px]">
          <button
            type="button"
            onClick={handleDismiss}
            className="text-[15px] font-extrabold text-[#94887B] hover:underline"
          >
            Cancelar
          </button>
          <h2
            id={titleId}
            className="font-display text-[18px] font-semibold text-[#3F362E]"
          >
            Agregar niño
          </h2>
          <button
            type="submit"
            form={formId}
            className="text-[15px] font-extrabold text-[#D9583C] hover:underline"
          >
            Guardar
          </button>
        </header>

        <div className="px-[26px] pb-[24px] pt-[24px]">
          <form id={formId} onSubmit={handleSubmit} noValidate>
            <div className="mb-[18px]">
              <label htmlFor={nameId} className={LABEL_CLASS}>
                NOMBRE COMPLETO
              </label>
              <input
                id={nameId}
                ref={nameInputRef}
                type="text"
                autoComplete="name"
                placeholder="Ej. Martina López"
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? nameErrorId : undefined}
                value={form.name}
                onChange={(event) => {
                  clearFieldError("name");
                  setForm((prev) => ({
                    ...prev,
                    name: event.target.value,
                  }));
                }}
                className={getInputClassName(Boolean(errors.name))}
              />
              {errors.name && (
                <p id={nameErrorId} className={ERROR_CLASS}>
                  {errors.name}
                </p>
              )}
            </div>

            <div className="mb-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <div>
                <label htmlFor={birthDateId} className={LABEL_CLASS}>
                  FECHA DE NACIMIENTO
                </label>
                <input
                  id={birthDateId}
                  ref={birthDateInputRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="off"
                  placeholder="dd/mm/aaaa"
                  aria-required="true"
                  aria-invalid={Boolean(errors.birthDate)}
                  aria-describedby={
                    errors.birthDate ? birthDateErrorId : undefined
                  }
                  value={form.birthDate}
                  onChange={handleBirthDateChange}
                  className={getInputClassName(Boolean(errors.birthDate))}
                />
                {errors.birthDate && (
                  <p id={birthDateErrorId} className={ERROR_CLASS}>
                    {errors.birthDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={roomId} className={LABEL_CLASS}>
                  SALA
                </label>
                <div className="relative">
                  <select
                    id={roomId}
                    ref={roomSelectRef}
                    aria-required="true"
                    aria-invalid={Boolean(errors.roomId)}
                    aria-describedby={errors.roomId ? roomErrorId : undefined}
                    value={form.roomId}
                    onChange={(event) => {
                      clearFieldError("roomId");
                      setForm((prev) => ({
                        ...prev,
                        roomId: event.target.value,
                      }));
                    }}
                    className={`${getInputClassName(
                      Boolean(errors.roomId),
                    )} appearance-none pr-[40px] font-bold`}
                  >
                    <option value="">Seleccioná una sala</option>
                    {roomsMock.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </select>
                  <svg
                    className="pointer-events-none absolute right-[16px] top-1/2 -translate-y-1/2"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#B0A290"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
                {errors.roomId && (
                  <p id={roomErrorId} className={ERROR_CLASS}>
                    {errors.roomId}
                  </p>
                )}
              </div>
            </div>

            <div className="mb-[18px]">
              <label htmlFor={allergiesId} className={LABEL_CLASS}>
                ALERGIAS (ETIQUETAS)
              </label>
              <input
                id={allergiesId}
                type="text"
                autoComplete="off"
                placeholder="Ej. Maní, Lactosa"
                value={form.allergies}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    allergies: event.target.value,
                  }))
                }
                className={getInputClassName(false)}
              />
            </div>

            <div>
              <label htmlFor={medicalNotesId} className={LABEL_CLASS}>
                NOTAS MÉDICAS
              </label>
              <textarea
                id={medicalNotesId}
                rows={4}
                placeholder="Indicaciones, medicación, contactos…"
                value={form.medicalNotes}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    medicalNotes: event.target.value,
                  }))
                }
                className={`${getInputClassName(
                  false,
                )} min-h-[90px] resize-y leading-[1.5]`}
              />
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
