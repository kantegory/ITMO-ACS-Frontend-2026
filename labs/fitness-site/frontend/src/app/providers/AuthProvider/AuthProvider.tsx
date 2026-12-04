import { AuthContext, useAuthProviderModel } from "../../../entities/user";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const authState = useAuthProviderModel();

  return (
    <AuthContext.Provider value={authState}>{children}</AuthContext.Provider>
  );
};
