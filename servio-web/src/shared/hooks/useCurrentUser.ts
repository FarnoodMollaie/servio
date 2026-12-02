import { useOutletContext } from "react-router-dom";
import type { User } from "../../features/auth/types/auth.types";
export function useCurrentUser() {
  return useOutletContext<User>();
}
