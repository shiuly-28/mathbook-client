import { createContext, useContext } from "react";

export type User = { id: string; name: string; role: "PLAYER" | "OWNER" | "ADMIN" };
export const UserContext = createContext<User | null>(null);
export const useUser = () => useContext(UserContext)!;