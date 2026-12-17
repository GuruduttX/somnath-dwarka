"use client";

import { useState } from "react";
import {
  RotateCcw,
  Ban,
  BadgeCheck,
  CreditCard,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PACKAGE_POLICIES } from "@/src/config/policies";

const iconMap: any = {
  "Refund": <RotateCcw className="w-5 h-5 text-orange-600" />,
  "Cancel": <Ban className="w-5 h-5 text-orange-600" />,
  "Confirmation": <BadgeCheck className="w-5 h-5 text-orange-600" />,
  "Payment": <CreditCard className="w-5 h-5 text-orange-600" />,
};

//refund?: string;
//   cancel?: string;
//   confirmation?: string;
//   payment?: string;



export default function Policies({ PackageData }: any) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Per-package policy editing was removed from the CMS; the same terms apply to
  // every package and live in src/config/policies.ts. Any package that still
  // carries its own policy text from before that change keeps winning.
  const policiesList = PackageData?.policies?.length ? PackageData.policies : PACKAGE_POLICIES;

  return (
    <section id="policies" className="max-w-6xl mx-auto py-6 md:py-20 px-6">
      <div className="mb-14 md:text-start">
        <h2 className="text-[22px] font-[860] leading-[28px] md:text-[28px] md:leading-[34px] text-[#1a2b49]">
          Policies & Important Information
        </h2>
        <p className="mt-4 text-gray-600 max-w-2xl leading-relaxed">
          Please review the following policies carefully before confirming your
          Somnath–Dwarka yatra.
        </p>
      </div>

      <div className="space-y-4">
        {policiesList.map((item: any, index: number) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className={`rounded-xl border transition-colors duration-300 overflow-hidden ${
 isOpen
                  ? "border-orange-300 bg-orange-50"
                  : "border-[#e6e3dc] bg-white hover:border-orange-300"
              }`}
            >
              {/* Toggle Header */}
              <button
                onClick={() => toggle(index)}
                className="w-full flex items-center justify-between px-6 py-4 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  {iconMap[item.title]}
                  <h3 className="text-base font-semibold text-gray-900">
                    {item.title}
                  </h3>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-orange-500 transition-transform duration-300 flex-shrink-0 ${
 isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Collapsible Description */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-6 pb-5">
                      <div className="h-px w-full bg-[#ff5b00] mb-4" />
                      <p className="text-gray-700 leading-relaxed text-sm md:text-base">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
