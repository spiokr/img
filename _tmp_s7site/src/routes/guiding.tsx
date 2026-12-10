import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/guiding")({
  beforeLoad: () => {
    throw redirect({ to: "/rules" });
  },
});
