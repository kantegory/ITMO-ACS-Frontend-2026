export type User = {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "admin" | "trainer";
  profile: {
    age: number | null;
    heightCm: number | null;
  };
};
