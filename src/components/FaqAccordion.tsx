"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "How is this different from just asking a general chatbot for career advice?",
    answer:
      "Instead of generic open-ended replies, the system combines your structured academic profile, a multi-dimension aptitude and interest assessment, a curated 22+ career catalog, and your real weekly study hours to generate validated recommendations, skill-gap radar charts, and month-by-month trackable roadmaps.",
  },
  {
    question: "Does it cover non-tech and hybrid careers, or only software roles?",
    answer:
      "It covers tech, hybrid, and non-tech fields equally — including Financial Analyst, Management Consultant, Digital Marketing Strategist, Market Research Analyst, HR Specialist, Supply Chain Analyst, Corporate Accountant, Mechanical Design Engineer, Product Manager, UX Designer, and Technical Writer.",
  },
  {
    question: "Are the salary and job growth numbers invented by AI?",
    answer:
      "Never. The AI is explicitly prevented from generating salary or market statistics. Every compensation and job outlook metric shown in the career library comes directly from curated database records attributed to the U.S. Bureau of Labor Statistics (BLS) Occupational Outlook Handbook with its projection period.",
  },
  {
    question: "What happens to my resume PDF and personal assessment data?",
    answer:
      "Your profile, assessment responses, resumes, roadmaps, mock interviews, and mentor chats are protected by Postgres Row Level Security (RLS). Only your authenticated account can read or modify your records, and you can delete your account and data anytime from Settings.",
  },
  {
    question: "Can I adjust my plan if I only have 6 to 8 hours per week during college exams?",
    answer:
      "Yes. Your onboarding profile captures your realistic weekly study hours (from 1 to 80 hours/week), and the roadmap generator scales monthly tasks, projects, and milestones to match your actual schedule.",
  },
  {
    question: "Are career recommendations guaranteed to get me hired?",
    answer:
      "No platform can guarantee employment. All AI recommendations, ATS scores, and interview feedback are clearly labeled as structured guidance to help you focus your preparation and build tangible proof of skill.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="card-surface overflow-hidden transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left"
            >
              <span className="font-serif text-base font-medium text-[#2E2A25] sm:text-lg">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#B5603C] transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-[#EADFCB] bg-[#FAF6EE]/55 px-6 py-4 text-sm leading-relaxed text-[#6F675C]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
