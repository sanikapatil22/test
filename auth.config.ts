import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";

const authConfig = {
  providers: [GitHub, Google],
} satisfies NextAuthConfig;

export default authConfig;
