import { build, preview } from "vite";

// Always test the local demo separately from the signed-in production build.
export async function demoPreview(suite) {
  const config = {
    configFile: false,
    envFile: false,
    logLevel: "error",
    define: {
      "import.meta.env.VITE_SUPABASE_URL": '""',
      "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": '""',
    },
    build: { outDir: "review/demo-" + suite, emptyOutDir: false },
    preview: { host: "127.0.0.1", port: 0 },
  };
  await build(config);
  return preview(config);
}
