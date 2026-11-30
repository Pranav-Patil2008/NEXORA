import nodemailer from "nodemailer";

// ============================================================
// NEXORA EMAIL CONFIGURATION
// ============================================================

const requireEmailConfig = () => {
  const user = String(process.env.EMAIL_USER || "").trim();
  const pass = String(process.env.EMAIL_PASS || "").trim();

  if (!user || !pass) {
    throw new Error(
      "Real email is not configured. Set EMAIL_USER and EMAIL_PASS in server/.env."
    );
  }

  return {
    user,
    pass,
  };
};

// ============================================================
// CREATE SMTP TRANSPORTER
// ============================================================

const createTransporter = () => {
  const { user, pass } = requireEmailConfig();

  const service = String(
    process.env.EMAIL_SERVICE || ""
  ).trim();

  const transport = service
    ? {
        service,
      }
    : {
        host:
          process.env.EMAIL_HOST ||
          "smtp.gmail.com",

        port: Number(
          process.env.EMAIL_PORT || 465
        ),

        secure:
          String(
            process.env.EMAIL_SECURE || "true"
          ).toLowerCase() !== "false",
      };

  return nodemailer.createTransport({
    ...transport,

    auth: {
      user,
      pass,
    },
  });
};

// ============================================================
// HTML ESCAPE
// ============================================================

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

// ============================================================
// URL ESCAPE
// ============================================================

const safeUrl = (value = "") =>
  escapeHtml(String(value).trim());

// ============================================================
// FORMAT EVENT DATE
// ============================================================

const formatEventDate = (value) => {
  if (!value) {
    return "Date to be announced";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

// ============================================================
// CONVERT MESSAGE TO HTML
// ============================================================

const messageToHtml = (message = "") => {
  return escapeHtml(message)
    .replace(/\r\n/g, "\n")
    .replace(/\n\n+/g, "<br><br>")
    .replace(/\n/g, "<br>");
};

// ============================================================
// SEND MAIL
// ============================================================

const sendMail = async (mailOptions) => {
  const transporter = createTransporter();

  const fromAddress =
    process.env.EMAIL_FROM ||
    process.env.EMAIL_USER;

  const info = await transporter.sendMail({
    ...mailOptions,

    from:
      mailOptions.from ||
      `"NEXORA Event Management" <${fromAddress}>`,
  });

  console.log(
    `[NEXORA EMAIL] Sent to ${mailOptions.to} | Message ID: ${info.messageId}`
  );

  return info;
};

// ============================================================
// INVITATION EMAIL
// ============================================================

export const sendInvitationEmail = async ({
  recipientEmail,
  recipientName,
  senderName,
  eventTitle,
  eventDate,
  eventLocation,
  role,
  category,
  message,
  invitationUrl,
  isExternal = false,
}) => {
  // ----------------------------------------------------------
  // VALIDATION
  // ----------------------------------------------------------

  if (!recipientEmail) {
    throw new Error(
      "Recipient email is required."
    );
  }

  if (!invitationUrl) {
    throw new Error(
      "Invitation URL is required."
    );
  }

  // ----------------------------------------------------------
  // SAFE VALUES
  // ----------------------------------------------------------

  const displayName =
    String(
      recipientName || "there"
    ).trim();

  const displaySender =
    String(
      senderName || "NEXORA Event Management Team"
    ).trim();

  const displayTitle =
    String(
      eventTitle || "NEXORA Event"
    ).trim();

  const displayLocation =
    String(
      eventLocation || "Location to be announced"
    ).trim();

  const displayRole =
    String(
      role || "Guest"
    ).trim();

  const displayCategory =
    String(
      category || ""
    ).trim();

  const displayMessage =
    String(
      message ||
        `Dear ${displayName},

We are delighted to invite you to be a part of ${displayTitle}, organized through NEXORA.

Your presence and valuable contribution would be greatly appreciated. This event brings together students, faculty members, professionals, and distinguished guests to celebrate creativity, innovation, collaboration, and the achievements of our community.

We would be honored to have you join us and share this memorable experience with our NEXORA community.

We sincerely hope you will accept our invitation and look forward to welcoming you with great enthusiasm.

Warm regards,

NEXORA Event Management Team`
    ).trim();

  const formattedDate =
    formatEventDate(eventDate);

  // ----------------------------------------------------------
  // ESCAPED VALUES
  // ----------------------------------------------------------

  const safeName =
    escapeHtml(displayName);

  const safeSender =
    escapeHtml(displaySender);

  const safeTitle =
    escapeHtml(displayTitle);

  const safeLocation =
    escapeHtml(displayLocation);

  const safeRole =
    escapeHtml(displayRole);

  const safeCategory =
    escapeHtml(displayCategory);

  const safeMessage =
    messageToHtml(displayMessage);

  const safeDate =
    escapeHtml(formattedDate);

  const acceptUrl =
    safeUrl(invitationUrl);

  /*
   * If your backend later provides a separate decline URL,
   * you can replace this with that URL.
   *
   * For now both buttons open the invitation page where the
   * recipient can accept or decline.
   */
  const declineUrl =
    safeUrl(invitationUrl);

  // ----------------------------------------------------------
  // SUBJECT
  // ----------------------------------------------------------

  const subject =
    `NEXORA Event Invitation — ${displayTitle}`;

  // ----------------------------------------------------------
  // PLAIN TEXT EMAIL
  // ----------------------------------------------------------

  const text = `
NEXORA EVENT INVITATION

${displayTitle}

Hello ${displayName}, you have received an event invitation.

Date & Time:
${formattedDate}

Location:
${displayLocation}

Role:
${displayRole}

${displayCategory
  ? `Category:\n${displayCategory}\n`
  : ""}

${displayMessage}

Accept invitation:
${invitationUrl}

Decline invitation:
${invitationUrl}

Warm regards,
${displaySender}

NEXORA Event Management
Where Campus Connects
`.trim();

  // ----------------------------------------------------------
  // HTML EMAIL
  // ----------------------------------------------------------

 const html = `
<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>NEXORA Event Invitation</title>

  <style>
    /* =========================================================
       BASE
    ========================================================= */

    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      background: #eef2ff;
      font-family:
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        Roboto,
        Helvetica,
        Arial,
        sans-serif;
      color: #172033;
      -webkit-font-smoothing: antialiased;
    }

    table {
      border-collapse: collapse;
    }

    img {
      border: 0;
      display: block;
      max-width: 100%;
    }

    a {
      text-decoration: none;
    }

    /* =========================================================
       ANIMATION
       Supported by some modern email clients.
       Static fallback remains perfect everywhere else.
    ========================================================= */

    @keyframes floatGlow {
      0% {
        transform: translateY(0px);
      }

      50% {
        transform: translateY(-8px);
      }

      100% {
        transform: translateY(0px);
      }
    }

    @keyframes shimmer {
      0% {
        background-position: -500px 0;
      }

      100% {
        background-position: 500px 0;
      }
    }

    @keyframes pulseSoft {
      0% {
        opacity: .45;
      }

      50% {
        opacity: .8;
      }

      100% {
        opacity: .45;
      }
    }

    .floating {
      animation: floatGlow 4s ease-in-out infinite;
    }

    .pulse {
      animation: pulseSoft 3s ease-in-out infinite;
    }

    .shimmer {
      background-size: 1000px 100%;
      animation: shimmer 5s linear infinite;
    }

    /* =========================================================
       RESPONSIVE
    ========================================================= */

    @media only screen and (max-width: 600px) {

      .outer-padding {
        padding: 18px 10px !important;
      }

      .main-card {
        border-radius: 18px !important;
      }

      .brand-area {
        padding: 24px 20px !important;
      }

      .hero {
        padding: 0 12px !important;
      }

      .hero-inner {
        padding: 30px 22px !important;
      }

      .hero-title {
        font-size: 26px !important;
      }

      .content {
        padding-left: 20px !important;
        padding-right: 20px !important;
      }

      .info-cell {
        display: block !important;
        width: 100% !important;
        border-right: 0 !important;
        border-bottom: 1px solid #e5e7eb !important;
      }

      .info-cell:last-child {
        border-bottom: 0 !important;
      }

      .button-cell {
        display: block !important;
        width: 100% !important;
        padding: 6px 0 !important;
      }

      .button {
        max-width: 100% !important;
      }

      .footer {
        padding-left: 20px !important;
        padding-right: 20px !important;
      }

    }

  </style>

</head>


<body>

<!-- =========================================================
     OUTER BACKGROUND
========================================================= -->

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    width:100%;
    background:
      radial-gradient(
        circle at 15% 10%,
        #dbeafe 0%,
        transparent 30%
      ),
      radial-gradient(
        circle at 85% 85%,
        #e0e7ff 0%,
        transparent 32%
      ),
      #eef2ff;
  "
>

<tr>

<td
  align="center"
  class="outer-padding"
  style="
    padding:42px 15px;
  "
>


<!-- =========================================================
     MAIN CARD
========================================================= -->

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  class="main-card"
  style="
    width:100%;
    max-width:700px;
    background:#ffffff;
    border-radius:28px;
    overflow:hidden;
    border:1px solid #e2e8f0;
    box-shadow:
      0 25px 70px rgba(30,41,59,.12);
  "
>


<!-- =========================================================
     BRAND HEADER
========================================================= -->

<tr>

<td
  class="brand-area"
  style="
    padding:30px 38px 24px;
    background:#ffffff;
  "
>

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
>

<tr>

<td valign="middle">

<div
  style="
    font-size:13px;
    line-height:1;
    font-weight:900;
    letter-spacing:3px;
    color:#4f46e5;
  "
>
  NEXORA
</div>

<div
  style="
    margin-top:8px;
    font-size:9px;
    font-weight:700;
    letter-spacing:2px;
    color:#94a3b8;
  "
>
  WHERE CAMPUS CONNECTS
</div>

</td>


<td
  align="right"
  valign="middle"
>

<div
  style="
    display:inline-block;
    padding:9px 14px;
    border-radius:999px;
    background:#eef2ff;
    border:1px solid #e0e7ff;
    color:#4f46e5;
    font-size:9px;
    font-weight:900;
    letter-spacing:1.2px;
    text-transform:uppercase;
  "
>
  ✦ EVENT INVITATION
</div>

</td>

</tr>

</table>

</td>

</tr>


<!-- =========================================================
     HERO
========================================================= -->

<tr>

<td
  class="hero"
  style="
    padding:0 22px;
  "
>

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    border-radius:24px;
    overflow:hidden;
    background:
      linear-gradient(
        135deg,
        #312e81 0%,
        #4338ca 25%,
        #2563eb 62%,
        #0891b2 100%
      );
  "
>

<tr>

<td
  class="hero-inner"
  style="
    position:relative;
    padding:42px 36px;
  "
>


<!-- Decorative glow -->

<div
  class="pulse"
  style="
    position:absolute;
    right:-70px;
    top:-70px;
    width:220px;
    height:220px;
    border-radius:50%;
    background:#ffffff;
    opacity:.08;
  "
>
</div>

<div
  class="floating"
  style="
    position:absolute;
    right:35px;
    bottom:-65px;
    width:130px;
    height:130px;
    border-radius:50%;
    background:#67e8f9;
    opacity:.10;
  "
>
</div>


<!-- Hero content -->

<div
  style="
    position:relative;
    z-index:2;
  "
>

<div
  style="
    display:inline-block;
    padding:7px 11px;
    border-radius:999px;
    background:rgba(255,255,255,.12);
    border:1px solid rgba(255,255,255,.20);
    color:#dbeafe;
    font-size:9px;
    font-weight:900;
    letter-spacing:1.8px;
    text-transform:uppercase;
  "
>
  ✦ NEXORA EVENT INVITATION
</div>


<div
  class="hero-title"
  style="
    margin-top:16px;
    font-size:32px;
    line-height:1.18;
    font-weight:900;
    letter-spacing:-.7px;
    color:#ffffff;
  "
>
  ${safeTitle}
</div>


<div
  style="
    margin-top:14px;
    max-width:520px;
    font-size:14px;
    line-height:1.75;
    color:#dbeafe;
  "
>
  Hello ${safeName}, you have received an
  invitation to be part of this special
  NEXORA experience.
</div>


<!-- Small accent -->

<table
  role="presentation"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    margin-top:22px;
  "
>

<tr>

<td
  style="
    width:34px;
    height:3px;
    border-radius:5px;
    background:#ffffff;
  "
></td>

<td style="width:6px;"></td>

<td
  style="
    width:8px;
    height:3px;
    border-radius:5px;
    background:#67e8f9;
  "
></td>

</tr>

</table>

</div>

</td>

</tr>

</table>

</td>

</tr>


<!-- =========================================================
     EVENT INFORMATION
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:30px 38px 0;
  "
>

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    border:1px solid #e2e8f0;
    border-radius:20px;
    background:#f8fafc;
    overflow:hidden;
  "
>

<tr>


<!-- DATE -->

<td
  class="info-cell"
  width="50%"
  valign="top"
  style="
    padding:20px;
    border-right:1px solid #e2e8f0;
  "
>

<div
  style="
    font-size:9px;
    font-weight:900;
    text-transform:uppercase;
    letter-spacing:1.5px;
    color:#94a3b8;
  "
>
  DATE & TIME
</div>

<div
  style="
    margin-top:8px;
    font-size:14px;
    line-height:1.55;
    font-weight:800;
    color:#1e293b;
  "
>
  ${safeDate}
</div>

</td>


<!-- LOCATION -->

<td
  class="info-cell"
  width="50%"
  valign="top"
  style="
    padding:20px;
  "
>

<div
  style="
    font-size:9px;
    font-weight:900;
    text-transform:uppercase;
    letter-spacing:1.5px;
    color:#94a3b8;
  "
>
  LOCATION
</div>

<div
  style="
    margin-top:8px;
    font-size:14px;
    line-height:1.55;
    font-weight:800;
    color:#1e293b;
  "
>
  📍 ${safeLocation}
</div>

</td>

</tr>

</table>

</td>

</tr>


<!-- =========================================================
     OPTIONAL DETAILS
========================================================= -->

${
  displayRole || displayCategory
    ? `
<tr>

<td
  class="content"
  style="
    padding:22px 38px 0;
  "
>

<div
  style="
    padding:18px 20px;
    border-radius:16px;
    background:#fafafa;
    border:1px solid #e5e7eb;
  "
>

<div
  style="
    margin-bottom:8px;
    font-size:9px;
    font-weight:900;
    color:#94a3b8;
    text-transform:uppercase;
    letter-spacing:1.5px;
  "
>
  INVITATION DETAILS
</div>

<div
  style="
    font-size:13px;
    line-height:1.7;
    color:#475569;
  "
>

${
  displayRole
    ? `
<strong style="color:#1e293b;">
  Role:
</strong>
${safeRole}
`
    : ""
}

${
  displayRole && displayCategory
    ? `
&nbsp;&nbsp;
<span style="color:#cbd5e1;">•</span>
&nbsp;&nbsp;
`
    : ""
}

${
  displayCategory
    ? `
<strong style="color:#1e293b;">
  Category:
</strong>
${safeCategory}
`
    : ""
}

</div>

</div>

</td>

</tr>
`
    : ""
}


<!-- =========================================================
     GREETING
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:32px 38px 0;
  "
>

<div
  style="
    font-size:18px;
    line-height:1.4;
    font-weight:900;
    color:#111827;
  "
>
  Dear ${safeName},
</div>

</td>

</tr>


<!-- =========================================================
     MESSAGE
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:14px 38px 0;
  "
>

<div
  style="
    font-size:14px;
    line-height:1.9;
    color:#475569;
  "
>
  ${safeMessage}
</div>

</td>

</tr>


<!-- =========================================================
     INVITATION CTA
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:32px 38px 10px;
  "
>

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    border-radius:20px;
    background:
      linear-gradient(
        135deg,
        #f8faff,
        #eef2ff
      );
    border:1px solid #e0e7ff;
  "
>

<tr>

<td
  align="center"
  style="
    padding:24px 20px;
  "
>

<div
  style="
    font-size:11px;
    font-weight:900;
    color:#4f46e5;
    text-transform:uppercase;
    letter-spacing:1.5px;
  "
>
  Your response matters
</div>

<div
  style="
    margin-top:7px;
    font-size:13px;
    line-height:1.6;
    color:#64748b;
  "
>
  Let us know whether you will be joining
  the NEXORA community for this experience.
</div>

</td>

</tr>

</table>

</td>

</tr>


<!-- =========================================================
     ACTION BUTTONS
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:16px 38px 12px;
  "
>

<table
  role="presentation"
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
>

<tr>


<!-- ACCEPT -->

<td
  class="button-cell"
  width="50%"
  align="center"
  style="
    padding-right:6px;
  "
>

<a
  href="${acceptUrl}"
  target="_blank"
  class="button"
  style="
    display:block;
    width:100%;
    box-sizing:border-box;
    padding:16px 18px;
    border-radius:14px;
    background:
      linear-gradient(
        135deg,
        #4f46e5,
        #2563eb
      );
    color:#ffffff;
    text-decoration:none;
    font-size:14px;
    font-weight:900;
    text-align:center;
    box-shadow:
      0 10px 25px rgba(79,70,229,.20);
  "
>
  ✓&nbsp;&nbsp; Accept Invitation
</a>

</td>


<!-- DECLINE -->

<td
  class="button-cell"
  width="50%"
  align="center"
  style="
    padding-left:6px;
  "
>

<a
  href="${declineUrl}"
  target="_blank"
  class="button"
  style="
    display:block;
    width:100%;
    box-sizing:border-box;
    padding:16px 18px;
    border-radius:14px;
    background:#ffffff;
    color:#475569;
    text-decoration:none;
    font-size:14px;
    font-weight:900;
    text-align:center;
    border:1px solid #cbd5e1;
  "
>
  Decline Invitation
</a>

</td>

</tr>

</table>

</td>

</tr>


<!-- =========================================================
     CTA DESCRIPTION
========================================================= -->

<tr>

<td
  align="center"
  class="content"
  style="
    padding:10px 38px 32px;
  "
>

<div
  style="
    font-size:10px;
    line-height:1.7;
    color:#94a3b8;
  "
>
  Click <strong>Accept Invitation</strong> or
  <strong>Decline Invitation</strong> to securely
  submit your response.
</div>

</td>

</tr>


<!-- =========================================================
     DIVIDER
========================================================= -->

<tr>

<td
  class="content"
  style="
    padding:0 38px;
  "
>

<div
  style="
    height:1px;
    background:#e5e7eb;
  "
></div>

</td>

</tr>


<!-- =========================================================
     FOOTER
========================================================= -->

<tr>

<td
  class="footer"
  align="center"
  style="
    padding:28px 38px 32px;
  "
>

<div
  style="
    font-size:14px;
    font-weight:900;
    letter-spacing:.3px;
    color:#334155;
  "
>
  NEXORA Event Management
</div>

<div
  style="
    margin-top:7px;
    font-size:11px;
    line-height:1.6;
    color:#94a3b8;
  "
>
  Creating meaningful event experiences.
</div>

<div
  style="
    margin-top:13px;
    font-size:9px;
    font-weight:800;
    color:#cbd5e1;
    letter-spacing:1.5px;
  "
>
  WHERE CAMPUS CONNECTS
</div>


${
  isExternal
    ? `
<div
  style="
    margin-top:18px;
    padding:12px 16px;
    border-radius:12px;
    background:#f8fafc;
    border:1px solid #f1f5f9;
    font-size:10px;
    line-height:1.7;
    color:#94a3b8;
  "
>
  🔒 This invitation contains a private response link.
  Please do not forward this email to another person.
</div>
`
    : ""
}

</td>

</tr>


</table>


<!-- =========================================================
     OUTSIDE FOOTER
========================================================= -->

<div
  style="
    max-width:620px;
    margin-top:18px;
    text-align:center;
    font-size:10px;
    line-height:1.7;
    color:#94a3b8;
  "
>
  You received this email because an invitation was
  created for your email address through NEXORA.
</div>


</td>

</tr>

</table>

</body>
</html>
`;

  // ==========================================================
  // SEND
  // ==========================================================

  return sendMail({
    to: recipientEmail,
    subject,
    text,
    html,
  });
};

// ============================================================
// PASSWORD RESET EMAIL
// ============================================================

export const sendPasswordResetEmail = async (
  options
) => {
  try {
    if (!options?.email) {
      throw new Error(
        "Password reset recipient email is required."
      );
    }

    if (!options?.resetUrl) {
      throw new Error(
        "Password reset URL is required."
      );
    }

    const message =
      options.message ||
      "You requested to reset your NEXORA account password.";

    const resetUrl =
      safeUrl(options.resetUrl);

    return await sendMail({
      to: options.email,

      subject:
        options.subject ||
        "NEXORA — Reset Your Password",

      text: `
NEXORA

${message}

Reset your password:
${options.resetUrl}

If you did not request this password reset, please ignore this email.
      `.trim(),

      html: `
<!DOCTYPE html>

<html>

<head>

  <meta charset="UTF-8" />

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>
    NEXORA Password Reset
  </title>

</head>

<body
  style="
    margin:0;
    padding:40px 15px;
    background:#f3f5fb;
    font-family:Arial,Helvetica,sans-serif;
  "
>

  <table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
  >

    <tr>

      <td align="center">

        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          style="
            max-width:600px;
            background:#ffffff;
            border-radius:22px;
            overflow:hidden;
            border:1px solid #e5e7eb;
          "
        >

          <tr>

            <td
              style="
                padding:30px;
                text-align:center;
                background:
                  linear-gradient(
                    135deg,
                    #4f46e5,
                    #2563eb
                  );
                color:#ffffff;
              "
            >

              <div
                style="
                  font-size:12px;
                  font-weight:800;
                  letter-spacing:2px;
                "
              >
                NEXORA
              </div>

              <h1
                style="
                  margin:12px 0 0;
                  font-size:26px;
                "
              >
                Reset Your Password
              </h1>

            </td>

          </tr>

          <tr>

            <td
              style="
                padding:32px;
              "
            >

              <p
                style="
                  margin:0 0 18px;
                  font-size:15px;
                  color:#334155;
                "
              >
                Hi there,
              </p>

              <p
                style="
                  margin:0;
                  font-size:14px;
                  line-height:1.8;
                  color:#475569;
                "
              >
                ${escapeHtml(message)}
              </p>

              <div
                style="
                  text-align:center;
                  margin:30px 0;
                "
              >

                <a
                  href="${resetUrl}"
                  target="_blank"
                  style="
                    display:inline-block;
                    padding:14px 25px;
                    border-radius:12px;
                    background:#4f46e5;
                    color:#ffffff;
                    text-decoration:none;
                    font-weight:800;
                  "
                >
                  Reset Password
                </a>

              </div>

              <p
                style="
                  margin:0;
                  font-size:12px;
                  line-height:1.7;
                  color:#94a3b8;
                "
              >
                If you did not request this password reset,
                you can safely ignore this email.
              </p>

            </td>

          </tr>

          <tr>

            <td
              style="
                padding:20px;
                text-align:center;
                background:#f8fafc;
                color:#94a3b8;
                font-size:11px;
              "
            >
              NEXORA · Where Campus Connects
            </td>

          </tr>

        </table>

      </td>

    </tr>

  </table>

</body>

</html>
      `,
    });
  } catch (error) {
    console.error(
      "[NEXORA PASSWORD RESET EMAIL ERROR]",
      error
    );

    throw new Error(
      "Failed to send password reset email. Check SMTP configuration."
    );
  }
};