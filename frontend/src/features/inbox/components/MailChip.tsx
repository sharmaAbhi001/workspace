import { Badge } from "@/shared/components/ui/badge"
import { cn } from "@/shared/lib/utils"

import {
  CATEGORY_CHIP_CLASS,
  CATEGORY_LABELS,
  DECISION_CHIP_CLASS,
  DRAFT_CHIP_CLASS,
  STATUS_CHIP_CLASS,
  formatStatus,
} from "../lib/labels"
import type { EmailCategory, ProcessingStatus } from "../types"

type MailChipProps = {
  className?: string
} & (
  | { kind: "category"; value: EmailCategory }
  | { kind: "status"; value: ProcessingStatus }
  | { kind: "draft" }
  | { kind: "decision"; value: string }
)

export function MailChip(props: MailChipProps) {
  const className =
    props.kind === "category"
      ? CATEGORY_CHIP_CLASS[props.value]
      : props.kind === "status"
        ? STATUS_CHIP_CLASS[props.value]
        : props.kind === "draft"
          ? DRAFT_CHIP_CLASS
          : (DECISION_CHIP_CLASS[props.value] ?? DECISION_CHIP_CLASS.PENDING)

  const label =
    props.kind === "category"
      ? CATEGORY_LABELS[props.value]
      : props.kind === "status"
        ? formatStatus(props.value)
        : props.kind === "draft"
          ? "Draft"
          : props.value === "PENDING"
            ? "Awaiting approval"
            : props.value.replaceAll("_", " ")

  return (
    <Badge
      variant="outline"
      className={cn("border font-medium capitalize", className, props.className)}
    >
      {label}
    </Badge>
  )
}
