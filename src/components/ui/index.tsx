import { Input as TextInput } from "./input";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon } from "../graphics/Icon";

type Props = {
  secondary?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
};
function buttonClass({ secondary, small, className }: Props) {
  return [
    "btn",
    secondary ? "secondary" : "",
    small ? "small" : "",
    className,
  ].join(" ");
}
export function Button({
  secondary,
  small,
  className,
  children,
  ...rest
}: Props & ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...rest}
      className={buttonClass({ secondary, small, className, children })}
    >
      {children}
    </button>
  );
}
export function ButtonLink({ href, ...props }: Props & { href: string }) {
  return (
    <Link href={href} className={buttonClass(props)}>
      {props.children}
    </Link>
  );
}
export function Card({ className = "", ...rest }: ComponentProps<"div">) {
  return <div {...rest} className={"panel " + className} />;
}
export function Badge({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={"badge " + className}>{children}</span>;
}
export function ErrorText({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-2 font-bold text-sm mt-2"
    >
      <Icon name="alert" size={18} />
      {children}
    </p>
  );
}
export function Input({
  id,
  label,
  error,
  action,
  ...props
}: ComponentProps<"input"> & {
  id: string;
  label: string;
  error?: string;
  action?: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block mb-2 font-medium text-sm">
        {label}
      </label>
      <div className="relative">
        <TextInput
          id={id}
          className={"field h-auto " + (action ? "pr-14!" : "")}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-error" : undefined}
          {...props}
        />
        {action}
      </div>
      {error && <ErrorText id={id + "-error"}>{error}</ErrorText>}
    </div>
  );
}
export function Accordion({ items }: { items: string[][] }) {
  return (
    <div>
      {items.map(([q, a]) => (
        <details className="faq-item" key={q}>
          <summary className="py-6 flex items-center justify-between gap-5 text-lg sm:text-xl font-medium tracking-tight">
            {q}
            <Icon name="plus" size={25} className="plus" />
          </summary>
          <p className="pb-6 max-w-2xl">{a}</p>
        </details>
      ))}
    </div>
  );
}
export function Stepper({ step }: { step: number }) {
  return (
    <ol aria-label="Progress" className="steps">
      {["Idea", "Questions", "Review", "Download"].map((label, i) => (
        <li
          key={label}
          aria-current={i === step ? "step" : undefined}
          data-reached={i <= step}
        >
          <span>{i < step ? <Icon name="check" size={15} /> : i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}
