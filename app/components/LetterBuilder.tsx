"use client";

import { useEffect, useRef, useState } from "react";
import RepFinder from "./RepFinder";

const LETTER = `Dear [Representative's Name],

My name is [Your Name], and I'm a young adult concerned about the rapidly increasing AI data centers across the United States. AI can be a good thing, but we need to think about the negative impacts of the facilities housing this technology.

Air and noise pollution are the most urgent concerns. AI data centers can contribute to air pollution by using fossil fuels or by using backup diesel generators. The emissions from these can make respiratory conditions such as asthma worse. Noise pollution from the equipment and generators can keep people up, increase stress, and make existing conditions worse. Low-income and already polluted communities are probably the most negatively impacted.

I think we need to keep the environment and communities in mind when creating new technology. I would appreciate it if you would help create rules about the impact a data center would have, better air and noise pollution laws, report air and noise pollution, give the community an opportunity to voice their concerns, and consider the impact a data center would have before allowing a new data center to be built.

Every community should be able to say no to technology that negatively impacts their community. As a young person, I think about the legacy the decision makers will leave the world for future generations. No one should be forced to suffer because of where they live or how much money they make.

Thank you for taking the time to read this and I hope you will help create rules that prevent negatively impacting communities when advancing AI.

Sincerely,

[Your Name]
[City, State]`;

export default function LetterBuilder() {
  const [copied, setCopied] = useState(false);
  const [recipient, setRecipient] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const letter = recipient
    ? LETTER.replace("[Representative's Name]", recipient)
    : LETTER;

  async function copy() {
    try {
      await navigator.clipboard?.writeText(letter);
    } catch {
      // Clipboard can be blocked; still show feedback.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-col gap-6">
      <RepFinder
        selected={recipient}
        onSelect={(o) => {
          setRecipient(o.salutation);
          setCopied(false);
        }}
      />
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_8px_30px_rgba(30,68,51,0.10)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-mist px-7 py-[18px]">
          <span className="flex items-center gap-2.5 font-semibold text-forest">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            Letter to {recipient ?? "Your Representative"}
          </span>
          <button
            type="button"
            onClick={copy}
            aria-live="polite"
            className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 text-base font-semibold ${
              copied
                ? "bg-moss text-white"
                : "bg-amber text-ink-dark shadow-[0_4px_14px_rgba(226,162,59,0.35)] hover:bg-amber-dark"
            }`}
          >
            {copied ? (
              <>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12l5 5L20 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="11" height="11" rx="2" />
                  <path d="M5 15V5a2 2 0 0 1 2-2h8" />
                </svg>
                Copy Letter
              </>
            )}
          </button>
        </div>
        <div className="min-h-80 whitespace-pre-line px-6 py-8 font-serif text-[19px] leading-[1.75] text-ink sm:px-11 sm:py-10">
          {letter}
        </div>
      </div>
    </div>
  );
}
