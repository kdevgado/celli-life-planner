// Generate native shells from the locked Capacitor templates. No signing keys or web builds are tracked.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const platform = process.argv[2];
if (!["android", "ios"].includes(platform))
  throw Error("Choose android or ios");
const cap = (task) =>
  execFileSync(
    process.execPath,
    ["node_modules/@capacitor/cli/bin/capacitor", task, platform],
    { stdio: "inherit" },
  );
if (!existsSync(platform)) cap("add");
function modify(file, fn) {
  const current = readFileSync(file, "utf8");
  const next = fn(current);
  if (current !== next) writeFileSync(file, next);
}
if (platform === "android") {
  const plugin = readFileSync(
    "node_modules/@capgo/capacitor-health/android/src/main/AndroidManifest.xml",
    "utf8",
  );
  const permissions = [
    ...new Set(
      [...plugin.matchAll(/android:name="(android\.permission\.[^"]+)"/g)].map(
        (m) => m[1],
      ),
    ),
  ];
  const read = "android.permission.health.READ_STEPS";
  if (!permissions.includes(read))
    throw Error("Check the health plugin permissions.");
  const block = permissions
    .map(
      (p) =>
        '<uses-permission android:name="' +
        p +
        '"' +
        (p === read ? "" : ' tools:node="remove"') +
        " />",
    )
    .join("\n    ");
  modify("android/app/src/main/AndroidManifest.xml", (xml) => {
    if (!xml.includes("xmlns:tools="))
      xml = xml.replace(
        "<manifest ",
        '<manifest xmlns:tools="http://schemas.android.com/tools" ',
      );
    return xml
      .replace(/\s*<!-- steps:start -->[\s\S]*?<!-- steps:end -->/, "")
      .replace('android:allowBackup="true"', 'android:allowBackup="false"')
      .replace(
        "</manifest>",
        "    <!-- steps:start -->\n    " +
          block +
          "\n    <!-- steps:end -->\n</manifest>",
      );
  });
} else {
  const entitlements = "ios/App/App/App.entitlements";
  if (!existsSync(entitlements))
    writeFileSync(
      entitlements,
      '<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>com.apple.developer.healthkit</key><true/></dict></plist>',
    );
  if (
    !readFileSync(entitlements, "utf8").includes(
      "com.apple.developer.healthkit",
    )
  )
    throw Error("Enable HealthKit in your existing entitlements.");
  modify("ios/App/App/Info.plist", (xml) =>
    xml.includes("NSHealthShareUsageDescription")
      ? xml
      : xml.replace(
          "</dict>\n</plist>",
          "<key>NSHealthShareUsageDescription</key><string>Our Life reads your daily step count and syncs the total with your personal planner.</string>\n</dict>\n</plist>",
        ),
  );
  if (
    !readFileSync("ios/App/App/Info.plist", "utf8").includes(
      "NSHealthShareUsageDescription",
    )
  )
    throw Error("Check Info.plist for the step read permission.");
  modify("ios/App/App.xcodeproj/project.pbxproj", (s) =>
    s.includes("CODE_SIGN_ENTITLEMENTS")
      ? s
      : s.replaceAll(
          "INFOPLIST_FILE = App/Info.plist;",
          "CODE_SIGN_ENTITLEMENTS = App/App.entitlements;\n\t\t\t\tINFOPLIST_FILE = App/Info.plist;",
        ),
  );
}
if (!process.argv.includes("--prepare-only")) cap("sync");
