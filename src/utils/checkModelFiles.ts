import type { ModeloConfig } from "../lib/inference/models";

export interface ModelFilesCheck {
  ok: boolean;
  missing: string[];
}

const REQUIRED_META = ["tokenizer.json", "tokenizer_config.json", "config.json"];

export async function checkModelFiles(model: ModeloConfig): Promise<ModelFilesCheck> {
  const files = [...REQUIRED_META, model.arquivoOnnx];
  const missing: string[] = [];

  await Promise.all(
    files.map(async (file) => {
      const url = `${model.baseUrl}/${file}`;
      try {
        const res = await fetch(url, { method: "HEAD" });
        const contentType = res.headers.get("Content-Type") ?? "";
        if (!res.ok || contentType.includes("text/html")) {
          missing.push(file);
        }
      } catch {
        missing.push(file);
      }
    }),
  );

  return { ok: missing.length === 0, missing };
}