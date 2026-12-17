import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const proxy = {
  "/api": {
    target: process.env.API_TARGET || "http://127.0.0.1:3001",
    rewrite: (path) => path.replace(/^\/api/, ""),
  },
};
export default defineConfig({
  plugins: [vue()],
  server: {
    watch: {
      ignored: [
        "**/.defense/**",
        "**/*.docx",
        "**/*.pdf",
        "**/*.tmp",
        "**/~$*",
      ],
    },
    port: Number(process.env.WEB_PORT || 5173),
    strictPort: true,
    proxy,
  },
  preview: { port: 4173, strictPort: true, proxy },
});
