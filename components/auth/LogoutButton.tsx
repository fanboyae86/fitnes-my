import { logout } from "./actions";
import { Button } from "@/components/ui/Button";

export interface LogoutButtonProps {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}

export function LogoutButton({ variant = "ghost" }: LogoutButtonProps) {
  return (
    <form action={logout}>
      <Button
        type="submit"
        variant={variant}
        fullWidth
        size="sm"
      >
        Вийти
      </Button>
    </form>
  );
}

