import { UserContext } from "@/context/userContext";
import { useRouter } from "next/navigation";
import { useContext } from "react";

export function useRequireLogin() {
  const userContext = useContext(UserContext);
  const router = useRouter();

  return () => {
    if (userContext.user !== null) {
      return true;
    }
    if (!userContext.isLoading && userContext.admin === null) {
      router.push("/auth/login");
    }
    return false;
  };
}
