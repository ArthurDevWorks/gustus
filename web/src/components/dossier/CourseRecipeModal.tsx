"use client";

import { useEffect } from "react";
import type { DossierCourse } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";

export interface CourseRecipeModalProps {
  courseLabel: string;
  course: DossierCourse;
  onClose: () => void;
}

/**
 * Accessible drawer/modal presenting step-by-step preparation instructions for a course.
 */
export function CourseRecipeModal({
  courseLabel,
  course,
  onClose,
}: CourseRecipeModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-on-surface-charcoal/70 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-[1.25rem] border border-border-delicate bg-canvas-cream p-6 shadow-level-3 sm:rounded-[1rem]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border-delicate pb-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                {courseLabel}
              </span>
              <span className="rounded-full bg-wine-soft-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-primary-container">
                {course.time}
              </span>
            </div>
            <h2
              id="course-modal-title"
              className="font-serif text-[22px] font-semibold leading-7 text-primary"
            >
              {course.title}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Fechar modo de preparo"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-delicate bg-surface-card font-sans text-[16px] text-on-surface-variant hover:bg-surface-cream-hover cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="mt-4 font-sans text-[14px] leading-6 text-on-surface-variant">
          {course.summary}
        </p>

        <div className="mt-5 flex flex-col gap-3">
          <h3 className="font-sans text-[12px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Modo de Preparo Passo a Passo
          </h3>

          <ol className="flex flex-col gap-3">
            {course.steps.map((step, index) => (
              <li
                key={`${course.title}-step-${index}`}
                className="flex items-start gap-3 rounded-[0.75rem] border border-border-delicate bg-surface-card p-3.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-container font-sans text-[12px] font-semibold text-white">
                  {index + 1}
                </span>
                <span className="font-sans text-[14px] leading-6 text-on-surface">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6">
          <Button variant="primary" fullWidth onClick={onClose}>
            Voltar ao Dossiê
          </Button>
        </div>
      </div>
    </div>
  );
}
