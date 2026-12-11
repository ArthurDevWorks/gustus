"use client";

import { useState } from "react";
import { ChevronDownIcon } from "./LandingIcons";
import { FAQ_ITEMS } from "./landingData";

/**
 * Accessible FAQ accordion addressing Gustus modes, zero-friction onboarding, and offline vouchers.
 */
export function LandingFaq() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-3">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${item.id}-panel`;
        const buttonId = `${item.id}-button`;

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-[0.75rem] border border-border-delicate bg-surface-card shadow-level-1 transition-colors duration-200"
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="flex w-full min-h-[60px] items-center justify-between gap-4 px-5 py-4 text-left font-serif text-[18px] font-medium leading-6 text-primary transition-colors duration-200 hover:bg-surface-cream-hover/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-container/30 cursor-pointer sm:px-6 sm:text-[20px]"
              >
                <span>{item.question}</span>
                <ChevronDownIcon
                  className={`h-5 w-5 shrink-0 text-secondary transition-transform duration-200 motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>
            </h3>

            {isOpen ? (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="border-t border-border-delicate px-5 py-4 font-sans text-[15px] leading-6 text-on-surface-variant sm:px-6"
              >
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
