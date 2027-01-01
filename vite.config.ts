/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In development the browser talks to Vite only; Vite forwards /api to the services running locally.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api/users": "http://127.0.0.1:3001",
      "/api/content": "http://127.0.0.1:3004",
      "/api/stats": "http://127.0.0.1:3005",
      "/api/rooms": "http://127.0.0.1:3002",
      "/api/games": "http://127.0.0.1:3003",
      "/ws": {
        target: "http://127.0.0.1:3003",
        ws: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./test/setup.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
  },
});
