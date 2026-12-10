import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/senta")({
  beforeLoad: () => {
    throw redirect({ to: "/world" });
  },
});
