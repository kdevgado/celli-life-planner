// Storage IDs stay fixed even when a person's display name changes.
export function profile(id, firstName, lastName) {
  return {
    id,
    firstName,
    lastName,
    fullName: [firstName, lastName].filter(Boolean).join(" "),
    initials: (
      Array.from(firstName)[0] + (Array.from(lastName)[0] ?? "")
    ).toUpperCase(),
  };
}

export const eliana = profile("Eliana", "Eliana", "Grace");
export const elias = profile("Elias Valor", "Elias", "Valor");
export const profiles = { [eliana.id]: eliana, [elias.id]: elias };
export const firstName = (id) => profiles[id]?.firstName ?? id;
export const partner = elias.id;
export const legacyPartner = "Kairus";
export const accountKey = (name) => (name === legacyPartner ? partner : name);

// Only update system-defined fields on the freshly read copy. Keep authored text,
// filenames and the original account's storage prefix intact.
export function updateLabels(body) {
  for (const item of [...body.tasks, ...body.goals]) {
    if (item.owner === legacyPartner) item.owner = partner;
  }
  function move(fields, suffix) {
    const oldKey = legacyPartner + suffix;
    const key = partner + suffix;
    if (Object.hasOwn(fields, oldKey) && !Object.hasOwn(fields, key)) {
      fields[key] = fields[oldKey];
      delete fields[oldKey];
    }
  }
  for (const suffix of [
    "’s word",
    "’s priorities",
    "’s growth",
    "’s appreciation",
    " chooses",
  ]) {
    move(body.plan, suffix);
  }
  for (const [month, prompts] of Object.entries(body.notes)) {
    if (/^2027-\d{2}$/.test(month)) move(prompts, "’s next action");
  }
}
