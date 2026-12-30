import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the repository root, so the build goes there.
// emptyOutDir stays off: the root also holds this app folder and the git files.
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: "..",
    emptyOutDir: false,
    assetsDir: "assets",
  },
});
