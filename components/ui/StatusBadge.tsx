import type { MembershipStatus } from "@/lib/types";
import { Badge } from "./Badge";

export interface StatusBadgeProps {
  status?: MembershipStatus | null;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (!status) {
    return (
      <Badge variant="frozen">
        Немає абонементу
      </Badge>
    );
  }

  if (status === "active") {
    return (
      <Badge variant="active">
        Активний
      </Badge>
    );
  }

  if (status === "frozen") {
    return (
      <Badge variant="frozen">
        Заморожений
      </Badge>
    );
  }

  return (
    <Badge variant="expired">
      Прострочений
    </Badge>
  );
}

