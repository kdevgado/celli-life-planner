// The email HTML is sent by Supabase, outside the Vite app. All artwork is
// optional. Solid colours, readable text and the action remain if CSS is stripped.
export const senderName = "Our Life Planner";
const messages = [
  {
    id: "confirmation",
    label: "Confirm signup",
    subject: "Confirm your email for Our Life 2027",
    preview: "Open your private planner and start planning your year.",
    heading: "Welcome to your planner",
    message:
      "Confirm your email to open your private space. You can invite a partner whenever you’re ready.",
    action: "Confirm my email",
    safety:
      "If you didn’t sign up for Our Life 2027, you can safely ignore this email.",
    accent: "#802d4c",
    ink: "#462636",
    muted: "#71545c",
    wash: "#fcf5f2",
    sky: "#fcebe3",
    hills: ["#c4888c", "#dca29f", "#e7b5ae", "#eed0bd"],
  },
  {
    id: "recovery",
    label: "Reset password",
    subject: "Set or reset your Our Life 2027 password",
    preview: "Use this private link to choose a password for your planner.",
    heading: "Choose a new password",
    message:
      "Use this link to set your password. Your plans and memories will stay in place.",
    action: "Set my password",
    safety:
      "If you didn’t request this email, you can ignore it. Your password will stay the same.",
    accent: "#006474",
    ink: "#173d45",
    muted: "#425f64",
    wash: "#f0f8f7",
    sky: "#def2f1",
    hills: ["#639d9c", "#85b2ac", "#a8ccc3", "#c5ded1"],
  },
];

// Use the provider's signed link for both flows. Never interpolate user
// metadata, a live token, a hard-coded redirect or a tracking URL.
const actionLink = "{{ .ConfirmationURL }}";
function render(mail) {
  const { accent, ink, muted, wash, sky, hills } = mail;
  const landscape = [
    `radial-gradient(ellipse 72% 43% at 103% 112%, ${hills[0]} 98%, transparent 100%)`,
    `radial-gradient(ellipse 78% 54% at -6% 113%, ${hills[1]} 98%, transparent 100%)`,
    `radial-gradient(ellipse 68% 46% at 103% 96%, ${hills[2]} 98%, transparent 100%)`,
    `radial-gradient(ellipse 64% 48% at -2% 97%, ${hills[3]} 98%, transparent 100%)`,
    "radial-gradient(circle at 51% 79%, #ffdf9b 0, #ffce85 36px, transparent 37px)",
    `linear-gradient(170deg, ${sky} 12%, #fff4df 98%)`,
  ].join(", ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <title>${mail.subject}</title>
  <style>
    @media only screen and (max-width:480px){
      .frame{padding:16px 10px!important}
      .letter{padding:28px 20px 26px!important}
      .letter h1{font-size:29px!important;line-height:34px!important}
      .sky{height:122px!important;padding:18px 20px 0!important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${wash};color:${ink};font-family:Arial,Helvetica,sans-serif">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${mail.preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${wash}">
    <tr><td class="frame" align="center" style="padding:36px 16px">
      <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="max-width:560px;border:1px solid #e6dfd4;border-radius:24px;border-spacing:0;overflow:hidden;background-color:#ffffff">
        <tr><td class="sky" height="148" valign="top" bgcolor="${sky}" style="height:148px;padding:24px 30px 0;border-radius:23px 23px 0 0;background-color:${sky};background-image:${landscape}">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font:normal 26px/32px Georgia,'Times New Roman',serif;color:${ink}"><span aria-hidden="true" style="font-size:18px;color:#96651f">&#10022;</span>&nbsp;Our Life</td>
              <td align="right" style="font:bold 12px/18px Arial,sans-serif;letter-spacing:4px;color:#7c571c">2027</td>
            </tr>
          </table>
        </td></tr>
        <tr><td class="letter" align="center" style="padding:36px 44px 32px">
          <h1 style="margin:0 0 15px;font:normal 36px/42px Georgia,'Times New Roman',serif;letter-spacing:-0.6px;color:${ink}">${mail.heading}</h1>
          <p style="margin:0 auto 25px;max-width:390px;font:normal 16px/25px Arial,Helvetica,sans-serif;color:${muted}">${mail.message}</p>
          <table role="presentation" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:0 auto">
            <tr><td align="center" bgcolor="${accent}" style="border-radius:28px;background-color:${accent};mso-padding-alt:15px 30px">
              <a href="${actionLink}" style="display:inline-block;padding:15px 30px;border-radius:28px;color:#ffffff;text-decoration:none;font:bold 16px/20px Arial,Helvetica,sans-serif">${mail.action}</a>
            </td></tr>
          </table>
          <p style="margin:14px 0 26px;font:normal 13px/20px Arial,Helvetica,sans-serif;color:${muted}">Keep this link private.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td align="center" style="border-top:1px solid #ebe3da;padding-top:20px">
              <p style="margin:0 auto;max-width:368px;font:normal 14px/21px Arial,Helvetica,sans-serif;color:${muted}">${mail.safety}</p>
            </td></tr>
          </table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body>
</html>`;
}

export const emails = messages.map(({ id, label, subject, ...content }) => ({
  id,
  label,
  subject,
  html: render({ subject, ...content }),
}));

export function emailSettings() {
  const fields = { smtp_sender_name: senderName };
  for (const mail of emails) {
    fields["mailer_subjects_" + mail.id] = mail.subject;
    fields["mailer_templates_" + mail.id + "_content"] = mail.html;
  }
  return fields;
}
