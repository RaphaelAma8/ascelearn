import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
      verificationStatus: "NONE" | "PENDING" | "VERIFIED" | "REJECTED";
    } & DefaultSession["user"];
  }
  interface User {
    id: string;
    role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
    verificationStatus: "NONE" | "PENDING" | "VERIFIED" | "REJECTED";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "STUDENT" | "INSTRUCTOR" | "ADMIN";
    verificationStatus: "NONE" | "PENDING" | "VERIFIED" | "REJECTED";
  }
}
