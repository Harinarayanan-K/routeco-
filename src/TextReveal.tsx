import { Fragment } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";

const character: Variants = {
  hidden: { opacity: 0.001, x: 50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", duration: 0.45, bounce: 0.25 },
  },
};

const word: Variants = {
  hidden: { opacity: 0.001, y: 18, filter: "blur(5px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export function CharacterReveal({
  text,
  onMount = false,
  delay = 0,
  className = "",
  stagger = 0.1,
}: {
  text: string;
  onMount?: boolean;
  delay?: number;
  className?: string;
  stagger?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;
  return (
    <motion.span
      className={`character-reveal ${className}`}
      initial="hidden"
      animate={onMount ? "visible" : undefined}
      whileInView={onMount ? undefined : "visible"}
      viewport={{ once: true, amount: 0.5 }}
      variants={{
        hidden: {},
        visible: {
          transition: { delayChildren: delay, staggerChildren: stagger },
        },
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((part, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="reveal-word">
              {Array.from(part).map((letter, j) => (
                <motion.span
                  className="reveal-character"
                  variants={character}
                  key={j}
                >
                  {letter}
                </motion.span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </motion.span>
  );
}

export function WordReveal({ text }: { text: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <span>{text}</span>;
  return (
    <motion.span
      className="word-reveal"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.05 } },
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((part, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <motion.span className="reveal-word" variants={word}>
              {part}
            </motion.span>
          </Fragment>
        ))}
      </span>
    </motion.span>
  );
}
