const { spawn, spawnSync } = require("child_process");
const path = require("path");

const PYTHON_SCRIPTS_DIR = path.join(__dirname, "..", "..", "python_scripts");

/**
 * Resolve a usable python executable. Priority:
 * 1. process.env.PYTHON_EXECUTABLE (if present and valid)
 * 2. try common candidates: python3, python, py
 * Returns the first candidate that responds to `--version` successfully.
 */
function findPythonExecutable() {
  const envExec = process.env.PYTHON_EXECUTABLE;
  const candidates = envExec ? [envExec] : ["python3", "python", "py"];

  for (const cmd of candidates) {
    try {
      const res = spawnSync(cmd, ["--version"], { encoding: "utf8" });
      if ((res.status === 0 && res.stdout && res.stdout.includes("Python")) || (res.stderr && res.stderr.includes("Python"))) {
        return cmd;
      }
    } catch (e) {
      // ignore and try next
    }
  }

  // fallback to the env value if provided (so original error is informative)
  return process.env.PYTHON_EXECUTABLE || "python3";
}

const PYTHON_EXECUTABLE = findPythonExecutable();

/**
 * Runs a python_scripts/<scriptName> with the given argv, captures stdout,
 * and parses the LAST line of stdout as JSON (train_model.py / predict.py /
 * evaluate.py all print progress to stderr and exactly one JSON line to
 * stdout as their final action).
 *
 * @param {string} scriptName e.g. "predict.py"
 * @param {string[]} args extra CLI arguments
 * @returns {Promise<object>} parsed JSON result
 */
function runPythonScript(scriptName, args = []) {
  return new Promise((resolve, reject) => {
    const scriptPath = path.join(PYTHON_SCRIPTS_DIR, scriptName);
    const child = spawn(PYTHON_EXECUTABLE, [scriptPath, ...args]);

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      // Surface Python's progress logs in the Node console for debugging.
      console.log(`[python:${scriptName}] ${chunk.toString().trim()}`);
    });

    child.on("error", (err) => {
      reject(new Error(`Failed to start Python process: ${err.message}`));
    });

    child.on("close", (code) => {
      const lines = stdout.trim().split("\n").filter(Boolean);
      const lastLine = lines[lines.length - 1];

      if (!lastLine) {
        return reject(
          new Error(
            `Python script "${scriptName}" produced no output. ` +
              `Exit code ${code}. stderr: ${stderr.slice(0, 500)}`
          )
        );
      }

      let parsed;
      try {
        parsed = JSON.parse(lastLine);
      } catch (e) {
        return reject(
          new Error(
            `Python script "${scriptName}" returned invalid JSON: ${lastLine.slice(0, 300)}`
          )
        );
      }

      if (parsed.success === false) {
        return reject(new Error(parsed.error || "Python script reported an unknown error"));
      }

      resolve(parsed);
    });
  });
}

module.exports = { runPythonScript };
