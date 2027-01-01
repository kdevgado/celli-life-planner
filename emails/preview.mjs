import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";
import { emails, senderName } from "./templates.mjs";

const local = existsSync(".env.local")
  ? parseEnv(readFileSync(".env.local", "utf8"))
  : {};
const ref =
  /^https:\/\/([a-z]{20})\.supabase\.co\/?$/.exec(
    local.VITE_SUPABASE_URL,
  )?.[1] ?? "_";
const dashboard = "https://supabase.com/dashboard/project/" + ref + "/auth";
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Our Life 2027 · Account emails</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#fbf8f5;color:#422933;font:16px/1.55 system-ui,sans-serif}
main{max-width:1320px;margin:auto;padding:clamp(14px,3vw,44px)}
header,section{margin:0 0 22px}
h1,h2{font:normal clamp(34px,4vw,48px)/1.1 Georgia,serif;margin:8px 0 12px}
h2{font-size:26px}
p{margin:8px 0 15px}
small{font-weight:650;letter-spacing:.13em;color:#81591c}
a{color:#79294a;text-underline-offset:4px}
button{border-radius:28px;border:1px solid #b89eaa;background:white;padding:11px 17px;color:#782744;font:600 14px system-ui;cursor:pointer}
button:hover{background:#fdf0f3}
.primary{background:#7e304e;color:white;border-color:#7e304e}
.primary:hover{background:#562138}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
.sender,article{border:1px solid #e9ded6;border-radius:22px;background:white;padding:clamp(14px,2vw,24px)}
.sender{margin-top:22px}
.sender strong{font:normal 24px Georgia,serif;margin-right:10px}
.messages{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
article{min-width:0;display:flex;flex-direction:column}
.subject{font-size:15px;min-height:44px;margin:0}
.actions{margin:14px 0 18px}
iframe{display:block;border:0;width:100%;border-radius:16px;pointer-events:none;min-height:650px}
#notice:not(:empty){position:fixed;bottom:22px;left:50%;transform:translateX(-50%);padding:14px 24px;background:#263d39;color:white;border-radius:26px;max-width:90vw;box-shadow:0 6px 16px #3a202122}
#manual{width:100%;height:170px}
@media(max-width:950px){.messages{grid-template-columns:100%}article{max-width:700px;width:100%;margin:auto}}
@media(max-width:520px){.messages article{padding:14px 0 0}article> :not(iframe){margin-inline:14px}iframe{min-height:740px}button{font-size:13px;padding:10px 12px}.row{gap:8px}}
</style>
</head>
<body><main>
<header>
<small>OUR LIFE &nbsp; / &nbsp; 2027</small>
<h1>Account emails</h1>
<p>These previews use sample links. Nothing is sent or changed here.</p>
<section class="sender">
<h2>1. Set the sender name</h2>
<p>In <a href="${dashboard}/smtp" target="_blank" rel="noreferrer">Supabase SMTP settings</a>, update only <b>Sender name</b> and save. Keep the existing address, username and password.</p>
<div class="row"><strong id="sender">${escape(senderName)}</strong><button data-copy="sender">Copy sender name</button></div>
</section>
<h2>2. Update both emails</h2>
<p>In <a href="${dashboard}/templates" target="_blank" rel="noreferrer">Supabase Email Templates</a>, open the matching template, paste its subject, replace the entire HTML in <b>Source</b> and save. Repeat for the other email. Supabase fills each private link when it sends the email.</p>
</header>
<section class="messages">
${emails
  .map(
    ({ id, label, subject, html }) => `<article>
<h2>${label}</h2>
<p class="subject"><b>Subject</b><br><span id="${id}-subject">${escape(subject)}</span></p>
<div class="row actions">
<button data-copy="${id}-subject">Copy subject</button>
<button class="primary" data-copy="${id}-html">Copy HTML</button>
</div>
<textarea id="${id}-html" hidden readonly>${escape(html)}</textarea>
<iframe title="${label} preview" tabindex="-1" sandbox="" inert srcdoc="${escape(html.replace("{{ .ConfirmationURL }}", "#preview"))}"></iframe>
</article>`,
  )
  .join("")}
</section>
<div role="status" id="notice"></div>
<label id="fallback" hidden>Copy the selected text with Ctrl+C or Command+C<textarea id="manual" readonly></textarea></label>
</main>
<script>
let timer;
for(const button of document.querySelectorAll("button[data-copy]")){
 button.addEventListener("click",async()=>{
 const field=document.getElementById(button.dataset.copy);
 const value=field.value??field.textContent;
 const fallback=document.getElementById("fallback");
 const notice=document.getElementById("notice");
 clearTimeout(timer);
 notice.textContent="";
 fallback.hidden=true;
 try{
   await navigator.clipboard.writeText(value);
   notice.textContent=button.textContent.slice(5)+" copied";
   timer=setTimeout(()=>{notice.textContent=""},2300);
 }catch{
   fallback.hidden=false;
   const box=document.getElementById("manual");
   box.value=value;
   box.focus();
   box.select();
 }
 });
}
</script></body>
</html>`;
mkdirSync("review", { recursive: true });
for (const { id, html } of emails)
  writeFileSync("review/" + id + ".html", html);
const file = "review/planner-emails.html";
writeFileSync(file, page);
console.log("Open the local email preview and setup instructions.");
console.log(pathToFileURL(file).href);
