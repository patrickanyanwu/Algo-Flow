import { ReactNode } from "react";

export type StepButtonProps = {
  label: string;
  isDisabled: boolean;
  onClick: () => void;
  children: ReactNode;
  repeatOnHold?: boolean;
};
