const nodemailer = require("nodemailer");

(async () => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const reportLink = `${process.env.CI_PROJECT_URL}/-/jobs/${process.env.TEST_JOB_ID}/artifacts/playwright-report/index.html`;

  const status =
    process.env.CI_JOB_STATUS === "success"
      ? "PASSED ✅"
      : "FAILED ❌";

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: "yogender682000@gmail.com",
    subject: `Playwright Report - ${status}`,
    text: `Playwright execution completed.

Status: ${status}
Project: ${process.env.CI_PROJECT_NAME}

Report:
${reportLink}`,
  });

  console.log("Email sent successfully");
})();