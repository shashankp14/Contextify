"use client";
import { motion, useReducedMotion } from "motion/react";
import { useState, type ReactNode } from "react";
import { Icon } from "../graphics/Icon";
import { Card } from "../ui";
const examples = [
  [
    "AGENTS.md",
    "Instructions for your AI",
    "Read the recipe schema before changing ingredient units. Test each conversion.",
  ],
  [
    "PRD.md",
    "Product requirements",
    "Households can scale portions and add missing ingredients to a shopping list.",
  ],
  [
    "ARCHITECTURE.md",
    "How the app fits together",
    "Store the original quantities with each recipe. Calculate new amounts when the serving count changes.",
  ],
  [
    "DESIGN.md",
    "Visual and interaction rules",
    "Keep the serving selector visible alongside the ingredient list.",
  ],
  [
    "TASKS.md",
    "A build checklist",
    "- [ ] Add a recipe form.\n- [ ] Test fractional measurements.\n- [ ] Combine duplicate shopping items.",
  ],
];

export function Showcase() {
  const [file, setFile] = useState(0);
  return (
    <div className="files-grid">
      <div className="panel file-options">
        {examples.map(([name, title], i) => (
          <button
            type="button"
            key={name}
            aria-pressed={file === i}
            onClick={() => setFile(i)}
          >
            <Icon name="file" size={19} />
            <span>
              <code>{name}</code>
              <small>{title}</small>
            </span>
          </button>
        ))}
      </div>
      <Card className="reader">
        <div className="reader-bar">
          <Icon name="code" size={18} />
          <code>{examples[file][0]}</code>
        </div>
        <div aria-live="polite" className="reader-body" key={file}>
          <h3>{examples[file][1]}</h3>
          <p>{examples[file][2]}</p>
        </div>
      </Card>
    </div>
  );
}
export function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={false}
      whileInView={reduced ? {} : { y: [8, 0], opacity: [0.8, 1] }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}
