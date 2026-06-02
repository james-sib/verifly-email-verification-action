const fs = require("node:fs/promises");

const API_BASE = process.env.VERIFLY_API_BASE || "https://verifly.email/api/v1";

function getInput(name, required = false) {
  const envName = `INPUT_${name.replace(/ /g, "_").replace(/-/g, "_").toUpperCase()}`;
  const value = process.env[envName] || "";
  if (required && !value) {
    throw new Error(`Missing required input: ${name}`);
  }
  return value;
}

function setOutput(name, value) {
  if (!process.env.GITHUB_OUTPUT) return;
  return fs.appendFile(process.env.GITHUB_OUTPUT, `${name}=${value}\n`, "utf8");
}

function parseEmails(text) {
  return [...new Set(
    text
      .split(/[\r\n,;\t ]+/)
      .map((value) => value.trim())
      .filter(Boolean)
  )];
}

async function request(apiKey, path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Verifly API ${response.status}`);
  }
  return data;
}

async function run() {
  const apiKey = getInput("api-key", true);
  const file = getInput("file", true);
  const mode = getInput("mode") || "verify";
  const output = getInput("output") || "verifly-results.json";

  const emails = parseEmails(await fs.readFile(file, "utf8"));
  let result;

  if (mode === "clean") {
    result = await request(apiKey, "/clean", { emails });
  } else if (mode === "verify") {
    if (emails.length > 100) {
      throw new Error("verify mode supports up to 100 emails per action run. Use clean mode or split the file.");
    }
    result = await request(apiKey, "/verify/batch", { emails });
  } else {
    throw new Error("mode must be verify or clean");
  }

  await fs.writeFile(output, `${JSON.stringify(result, null, 2)}\n`, "utf8");
  await setOutput("output", output);
  await setOutput("total", String(emails.length));
  console.log(`Verifly ${mode} complete for ${emails.length} emails. Wrote ${output}.`);
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
