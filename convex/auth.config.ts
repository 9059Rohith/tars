import { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      domain: "https://fit-chow-88.clerk.accounts.dev",
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
