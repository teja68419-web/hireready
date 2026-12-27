import { viteSingleFile } from "vite-plugin-singlefile";
export default ({ mode }) => ({
  plugins: mode === "offline" ? [viteSingleFile()] : [],
  server: { proxy: { "/api": "http://localhost:8080" } },
});
