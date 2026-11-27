"use client";

import type { ReactNode } from "react";

type Props = { onClose: () => void; children: ReactNode; className?: string };

export function Modal({ onClose, children, className }: Props) {
  return (
    <div className="overlay show" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"result" + (className ? " " + className : "")}>{children}</div>
    </div>
  );
}
