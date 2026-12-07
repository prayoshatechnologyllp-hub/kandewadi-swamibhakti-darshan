import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/AdminDashboard";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel | Shree Swami Samarth Maharaj Math" },
      {
        name: "description",
        content: "Trust administration dashboard for Shree Swami Samarth Maharaj Math, Kandewadi, Girgaum.",
      },
    ],
  }),
  component: AdminDashboard,
});
