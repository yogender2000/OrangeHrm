import nodemailer from "nodemailer";
import archiver from "archiver";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

// ─── CI Environment Variables ─────────────────────────────────────────────
const ENV = {
  smtpHost:    process.env.SMTP_HOST     || "",
  smtpPort:    parseInt(process.env.SMTP_PORT || "587"),
  sender:      process.env.EMAIL_SENDER  || "",
  password:    process.env.EMAIL_PASSWORD || "",
  recipients:  process.env.EMAIL_RECIPIENTS || "", // comma-separated
  pipelineId:  process.env.CI_PIPELINE_ID  || "local",
  pipelineUrl: process.env.CI_PIPELINE_URL || "",
  branch:      process.env.CI_COMMIT_BRANCH || "",
  commitMsg:   process.env.CI_COMMIT_MESSAGE || "",
  jobStatus:   process.env.CI_JOB_STATUS || "unknown",
  envName:     process.env.ENV_NAME || "qa",
  pagesUrl:    process.env.CI_PAGES_URL || "",
};

// ─── Parse JUnit XML for test summary ────────────────────────────────────
function getTestSummary(): {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: string;
} {
  try {
    const xml = fs.readFileSync("test-results/results.xml", "utf-8");
    const total    = parseInt(xml.match(/tests="(\d+)"/)?.[1]    || "0");
    const failed   = parseInt(xml.match(/failures="(\d+)"/)?.[1] || "0");
    const errors   = parseInt(xml.match(/errors="(\d+)"/)?.[1]   || "0");
    const skipped  = parseInt(xml.match(/skipped="(\d+)"/)?.[1]  || "0");
    const time     = parseFloat(xml.match(/time="([\d.]+)"/)?.[1] || "0");
    const passed   = total - failed - errors - skipped;
    const mins     = Math.floor(time / 60);
    const secs     = Math.round(time % 60);
    return {
      total,
      passed,
      failed: failed + errors,
      skipped,
      duration: `${mins}m ${secs}s`,
    };
  } catch {
    return { total: 0, passed: 0, failed: 0, skipped: 0, duration: "N/A" };
  }
}

// ─── Zip the HTML Report ──────────────────────────────────────────────────
async function zipReport(sourceDir: string, outPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(sourceDir)) {
      reject(new Error(`Report directory not found: ${sourceDir}`));
      return;
    }
    const output  = fs.createWriteStream(outPath);
    const archive = archiver("zip", { zlib: { level: 9 } });
    output.on("close", resolve);
    archive.on("error", reject);
    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

// ─── Build HTML Email Body ────────────────────────────────────────────────
function buildEmailBody(summary: ReturnType<typeof getTestSummary>): string {
  const statusColor  = summary.failed > 0 ? "#E24B4A" : "#639922";
  const statusLabel  = summary.failed > 0 ? "FAILED" : "PASSED";
  const passRate     = summary.total > 0
    ? Math.round((summary.passed / summary.total) * 100)
    : 0;

  const pagesLink = ENV.pagesUrl
    ? `<p><a href="${ENV.pagesUrl}" style="color:#534AB7">View Full HTML Report on GitLab Pages</a></p>`
    : "";

  return `
  <div style="font-family:sans-serif;max-width:600px;margin:0 auto">

    <!-- Header -->
    <div style="background:#534AB7;padding:20px 24px;border-radius:8px 8px 0 0">
      <h2 style="margin:0;color:#fff;font-size:18px">
        Playwright Test Report
      </h2>
      <p style="margin:4px 0 0;color:#CECBF6;font-size:13px">
        Pipeline #${ENV.pipelineId} &nbsp;|&nbsp; Branch: ${ENV.branch} &nbsp;|&nbsp; Env: ${ENV.envName.toUpperCase()}
      </p>
    </div>

    <!-- Status Banner -->
    <div style="background:${statusColor};padding:12px 24px">
      <span style="color:#fff;font-weight:600;font-size:16px">
        Overall Status: ${statusLabel}
      </span>
    </div>

    <!-- Summary Table -->
    <div style="border:1px solid #e0e0e0;border-top:none;padding:20px 24px">
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr style="background:#f5f5f5">
          <td style="padding:10px 12px;font-weight:600">Total Tests</td>
          <td style="padding:10px 12px">${summary.total}</td>
          <td style="padding:10px 12px;font-weight:600">Duration</td>
          <td style="padding:10px 12px">${summary.duration}</td>
        </tr>
        <tr>
          <td style="padding:10px 12px;font-weight:600;color:#639922">Passed</td>
          <td style="padding:10px 12px;color:#639922">${summary.passed}</td>
          <td style="padding:10px 12px;font-weight:600">Pass Rate</td>
          <td style="padding:10px 12px">${passRate}%</td>
        </tr>
        <tr style="background:#f5f5f5">
          <td style="padding:10px 12px;font-weight:600;color:#E24B4A">Failed</td>
          <td style="padding:10px 12px;color:#E24B4A">${summary.failed}</td>
          <td style="padding:10px 12px;font-weight:600;color:#BA7517">Skipped</td>
          <td style="padding:10px 12px;color:#BA7517">${summary.skipped}</td>
        </tr>
      </table>

      <!-- Pipeline Details -->
      <hr style="border:none;border-top:1px solid #e0e0e0;margin:16px 0"/>
      <table style="width:100%;font-size:13px;color:#555">
        <tr>
          <td style="padding:4px 0;width:130px;font-weight:600">Pipeline URL</td>
          <td><a href="${ENV.pipelineUrl}" style="color:#534AB7">${ENV.pipelineUrl || "N/A"}</a></td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-weight:600">Branch</td>
          <td>${ENV.branch}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-weight:600">Commit Message</td>
          <td>${ENV.commitMsg}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-weight:600">Environment</td>
          <td>${ENV.envName.toUpperCase()}</td>
        </tr>
      </table>

      ${pagesLink}

      <p style="font-size:12px;color:#999;margin-top:16px">
        Full HTML report attached as ZIP. Powered by GitLab CI + Playwright.
      </p>
    </div>
  </div>
  `;
}

// ─── Send Email ───────────────────────────────────────────────────────────
async function sendEmail(zipPath: string): Promise<void> {
  const summary = getTestSummary();

  const transporter = nodemailer.createTransport({
    host:   ENV.smtpHost,
    port:   ENV.smtpPort,
    secure: ENV.smtpPort === 465,
    auth: {
      user: ENV.sender,
      pass: ENV.password,
    },
  });

  const statusLabel = summary.failed > 0 ? "FAILED" : "PASSED";
  const subject = `[${statusLabel}] Playwright Report | Pipeline #${ENV.pipelineId} | ${ENV.branch} | ${ENV.envName.toUpperCase()}`;

  await transporter.sendMail({
    from:    `"GitLab CI Playwright" <${ENV.sender}>`,
    to:      ENV.recipients,           // e.g. "qa@company.com, dev@company.com"
    subject,
    html:    buildEmailBody(summary),
    attachments: [
      {
        filename: `playwright-report-${ENV.branch}-pipeline-${ENV.pipelineId}.zip`,
        path:     zipPath,
      },
    ],
  });

  console.log(`✅ Email sent to: ${ENV.recipients}`);
  console.log(`📊 Summary — Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed}`);
}

// ─── Main ─────────────────────────────────────────────────────────────────
async function main(): Promise<void> {
  const reportDir = "playwright-report";
  const zipPath   = "playwright-report.zip";

  if (!fs.existsSync(reportDir)) {
    console.error("❌ playwright-report/ not found. Did the test job run?");
    process.exit(1);
  }

  console.log("📦 Zipping playwright report...");
  await zipReport(reportDir, zipPath);
  console.log(`✅ Zipped: ${zipPath}`);

  console.log("📧 Sending email...");
  await sendEmail(zipPath);
}

main().catch((err) => {
  console.error("❌ Email send failed:", err.message);
  process.exit(1);
});