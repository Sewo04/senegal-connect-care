import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import process from "node:process";

export const runClinicalConsultation = createServerFn({ method: "POST" })
  .validator(z.object({ query: z.string().min(1) }))
  .handler(async ({ data }) => {
    // Disable TLS verification to bypass 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' issues on local environment
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
    try {
      const res = await fetch("https://api.dify.ai/v1/workflows/run", {
        method: "POST",
        headers: {
          Authorization: "Bearer app-SEbYGwkwYlxRs9UCexrVQaTF",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: { query: data.query },
          response_mode: "blocking",
          user: "MediLink-" + Date.now(),
        }),
      });

      if (!res.ok) {
        throw new Error(`Dify API responded with status ${res.status}`);
      }

      const responseData = await res.json();
      const outputs = responseData?.data?.outputs;
      const outText =
        typeof outputs === "string"
          ? outputs
          : outputs?.text || outputs?.answer || outputs?.result || JSON.stringify(outputs, null, 2);
      
      return { result: outText || "Aucune réponse reçue." };
    } catch (err: unknown) {
      console.error("Error in runClinicalConsultation server function:", err);
      throw new Error("Service temporairement indisponible");
    }
  });
