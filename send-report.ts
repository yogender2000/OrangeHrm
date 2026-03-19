import nodemailer from "nodemailer";
import fs from "fs";

// ─── CI Environment Variables ──────────────────────────────────────────────
const ENV = {
  sender:      process.env.EMAIL_SENDER?.trim()     || "",
  password:    process.env.EMAIL_PASSWORD?.trim()   || "",
  recipients:  process.env.EMAIL_RECIPIENTS?.trim() || "",
  pipelineId:  process.env.CI_PIPELINE_ID           || "local",
  pipelineUrl: process.env.CI_PIPELINE_URL          || "",
  branch:      process.env.CI_COMMIT_BRANCH         || "",
  commitMsg:   process.env.CI_COMMIT_MESSAGE        || "",
  envName:     process.env.ENV_NAME                 || "qa",
  pagesUrl:    process.env.CI_PAGES_URL             || "",
};

// ─── Validate Required Env Vars ───────────────────────────────────────────
function validateEnv(): void {
  const required: Record<string, string> = {
    EMAIL_SENDER:     ENV.sender,
    EMAIL_PASSWORD:   ENV.password,
    EMAIL_RECIPIENTS: ENV.recipients,
  };
  let hasError = false;
  for (const [key, val] of Object.entries(required)) {
    if (!val) {
      console.error(`❌ Missing required variable: ${key}`);
      hasError = true;
    }
  }
  if (hasError) process.exit(1);

  console.log("📋 Config:");
  console.log(`   Sender:     ${ENV.sender}`);
  console.log(`   Recipients: ${ENV.recipients}`);
  console.log(`   Branch:     ${ENV.branch}`);
  console.log(`   Pipeline:   ${ENV.pipelineId}`);
  console.log(`   Password:   ${"*".repeat(ENV.password.length)} (length: ${ENV.password.length})`);
}

// ─── Parse JUnit XML for test summary ─────────────────────────────────────
function getTestSummary(): {
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: string;
} {
  try {
    const xml     = fs.readFileSync("test-results/results.xml", "utf-8");
    const total   = parseInt(xml.match(/tests="(\d+)"/)?.[1]     || "0");
    const failed  = parseInt(xml.match(/failures="(\d+)"/)?.[1]  || "0");
    const errors  = parseInt(xml.match(/errors="(\d+)"/)?.[1]    || "0");
    const skipped = parseInt(xml.match(/skipped="(\d+)"/)?.[1]   || "0");
    const time    = parseFloat(xml.match(/time="([\d.]+)"/)?.[1] || "0");
    const passed  = total - failed - errors - skipped;
    const mins    = Math.floor(time / 60);
    const secs    = Math.round(time % 60);
    return { total, passed, failed: failed + errors, skipped, duration: `${mins}m ${secs}s` };
  } catch {
    console.warn("⚠️  Could not parse test-results/results.xml — using empty summary");
    return { total: 0, passed: 0, failed: 0, skipped: 0, duration: "N/A" };
  }
}

// ─── Build HTML Email Body ─────────────────────────────────────────────────
function buildEmailBody(summary: ReturnType<typeof getTestSummary>): string {
  const statusColor = summary.failed > 0 ? "#E24B4A" : "#639922";
  const statusLabel = summary.failed > 0 ? "FAILED"  : "PASSED";
  const passRate    = summary.total > 0
    ? Math.round((summary.passed / summary.total) * 100)
    : 0;

  const pagesLink = ENV.pagesUrl
    ? `<p><a href="${ENV.pagesUrl}" style="color:#534AB7">
         View Full Report on GitLab Pages
       </a></p>`
    : "";

  return `
  <div style="font-family:sans-serif;max-width:600px;margin:0 auto">

    <!-- Header -->
    <div style="background:#534AB7;padding:20px 24px;border-radius:8px 8px 0 0">
      <h2 style="margin:0;color:#fff;font-size:18px">Playwright Test Report</h2>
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
          <td style="padding:10px 12px;color:#639922"><b>${summary.passed}</b></td>
          <td style="padding:10px 12px;font-weight:600">Pass Rate</td>
          <td style="padding:10px 12px"><b>${passRate}%</b></td>
        </tr>
        <tr style="background:#f5f5f5">
          <td style="padding:10px 12px;font-weight:600;color:#E24B4A">Failed</td>
          <td style="padding:10px 12px;color:#E24B4A"><b>${summary.failed}</b></td>
          <td style="padding:10px 12px;font-weight:600;color:#BA7517">Skipped</td>
          <td style="padding:10px 12px;color:#BA7517"><b>${summary.skipped}</b></td>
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
          <td style="padding:4px 0;font-weight:600">Commit</td>
          <td>${ENV.commitMsg}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-weight:600">Environment</td>
          <td>${ENV.envName.toUpperCase()}</td>
        </tr>
      </table>

      ${pagesLink}

      <p style="font-size:12px;color:#999;margin-top:16px">
        Full HTML report attached. Powered by GitLab CI + Playwright.
      </p>
    </div>
  </div>
  `;
}

// ─── Send Email ────────────────────────────────────────────────────────────
async function sendEmail(): Promise<void> {
  const summary = getTestSummary();

  // ── Nodemailer transport ──────────────────────────────────────────────
  const transporter = nodemailer.createTransport({
    service: "gmail",          // handles host/port/TLS automatically for Gmail
    auth: {
      user: ENV.sender,
      pass: ENV.password,      // must be 16-char App Password — no spaces
    },
  });

  // ── Verify SMTP connection before sending ─────────────────────────────
  try {
    await transporter.verify();
    console.log("✅ Gmail SMTP connection verified");
  } catch (err: any) {
    console.error("❌ SMTP verify failed:", err.message);
    process.exit(1);
  }

  // ── Read HTML report file ─────────────────────────────────────────────
  const reportPath = "playwright-report/index.html";
  const attachments: nodemailer.SendMailOptions["attachments"] = [];

  if (fs.existsSync(reportPath)) {
    attachments.push({
      filename:    `playwright-report-${ENV.branch}-${ENV.pipelineId}.html`,
      content:     fs.readFileSync(reportPath, "utf-8"),
      contentType: "text/html",   // ← Gmail allows .html, blocks .zip
    });
    console.log("📎 Attaching playwright-report/index.html");
  } else {
    console.warn("⚠️  playwright-report/index.html not found — sending summary only");
  }

  const statusLabel = summary.failed > 0 ? "FAILED" : "PASSED";

  await transporter.sendMail({
    from:    `"GitLab CI Playwright" <${ENV.sender}>`,
    to:      ENV.recipients,
    subject: `[${statusLabel}] Playwright Report | Pipeline #${ENV.pipelineId} | ${ENV.branch} | ${ENV.envName.toUpperCase()}`,
    html:    buildEmailBody(summary),
    attachments,
  });

  console.log(`✅ Email sent to: ${ENV.recipients}`);
  console.log(`📊 Total: ${summary.total} | Passed: ${summary.passed} | Failed: ${summary.failed} | Skipped: ${summary.skipped}`);
}

// ─── Main ──────────────────────────────────────────────────────────────────
async function main(): Promise<void> {
  validateEnv();

  if (!fs.existsSync("playwright-report")) {
    console.error("❌ playwright-report/ not found. Did the test job run?");
    process.exit(1);
  }

  console.log("📧 Sending email...");
  await sendEmail();
}

main().catch((err) => {
  console.error("❌ Email send failed:", err.message);
  process.exit(1);
});