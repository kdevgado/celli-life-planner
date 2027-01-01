export const rituals = [
  "Time together",
  "An act of appreciation",
  "Something fun or restful",
];
export const vision = [
  ["Faith", "Prayer, purpose and spiritual growth.", "Faith"],
  ["Friendship", "Laughter, play and curiosity.", "Friendship"],
  ["Safe love", "Mutual respect, trust and repair.", "Mutual respect"],
  [
    "Individual growth",
    "Room for two sets of ambitions.",
    "Personal independence",
  ],
  ["Home & family", "A place to welcome the people we love.", "Home"],
  ["Experiences", "Adventures, everyday joys and memories.", "Experiences"],
];
export const pictures = [
  "Cover",
  ...vision.map(([name]) => name),
  "Year in review",
];
export const ordinary = [
  [
    "God at the centre",
    ["Faith", "Our shared spiritual practices"],
    ["Personal independence", "Our own independent growth"],
    ["Prayer", "A prayer for this season"],
  ],
  [
    "An ordinary Tuesday",
    ["Morning", "How we start the day"],
    ["During the day", "How we show care"],
    ["Evening", "How we unwind and connect"],
  ],
  [
    "Our friendship",
    ["Daily", "A small act of care"],
    ["Weekly", "Time together"],
    ["Monthly", "A date or memory"],
    ["Quarterly", "A moment to celebrate"],
    ["Try", "Something new to try"],
  ],
];
export const future = ["Home", "Finances", "Family"].map((name) => [
  name === "Family" ? "Family & future" : name,
  [name, "What we want"],
  [name === "Family" ? "Future" : name + " needs", "What needs to be in place"],
  [name + " conversation", "Next conversation"],
]);
export const yearEnd = [
  [
    "Looking back",
    ["Meaning", "What made this year meaningful"],
    ["Gratitude", "Three moments we’re grateful for"],
    ["Learned", "What we learned about friendship and love"],
    ["Letter", "A letter to our future selves"],
  ],
];
// Store partner fields by stable seat even when both people have the same name.
export function sharedWorkbook([one, two]) {
  if (!one || !two) return { promptLabel: (key) => key };
  const team = [
    [
      one.firstName,
      [one.id + "’s word", "My word for 2027"],
      [one.id + "’s priorities", "My personal priorities"],
      [one.id + "’s growth", "How I hope to grow"],
      [one.id + "’s appreciation", "What I appreciate about us"],
    ],
    [
      "Our shared vision",
      ["Shared values", "What we both value"],
      ["Practice", "What we want to practise"],
      ["Support", "How we support each other"],
      ["Release", "One thing we can release"],
    ],
    [
      two.firstName,
      [two.id + "’s word", "My word for 2027"],
      [two.id + "’s priorities", "My personal priorities"],
      [two.id + "’s growth", "How I hope to grow"],
      [two.id + "’s appreciation", "What I appreciate about us"],
    ],
  ];
  const repair = [
    [
      "Our communication agreement",
      ["Mutual respect", "Respectful words and behaviour"],
      ["Communication", "When we need a pause"],
    ],
    [
      "Our individual commitments",
      [one.id + " chooses", one.firstName + " chooses"],
      [two.id + " chooses", two.firstName + " chooses"],
    ],
  ];
  const reflection = [
    [
      "Celebrate",
      ["Favourite memory", "Favourite memory"],
      ["Appreciations", "Appreciations"],
    ],
    [
      "Reflect",
      ["How are we feeling?", "How are we feeling?"],
      ["What can we improve?", "What can we improve?"],
    ],
    [
      "Choose",
      [one.id + "’s next action", one.firstName + "’s next action"],
      [two.id + "’s next action", two.firstName + "’s next action"],
    ],
    [
      "Our next month",
      ["Our next step", "Our next step"],
      ["Looking forward to", "Looking forward to"],
    ],
  ];
  const exercises = [
    ["Two lives, one team", team],
    ["Faith, friendship & ordinary days", ordinary],
    ["Respect, communication & repair", repair],
    ["Home, finances & family", future],
    ["Year in review", yearEnd],
  ];
  const checkInLabels = new Map(reflection.flatMap(([, ...fields]) => fields));
  const promptLabel = (key) => checkInLabels.get(key) ?? key;
  const monthPrompts = [
    ...checkInLabels.keys(),
    "Three words for this month",
    "Make space for",
  ];

  return { team, repair, reflection, exercises, promptLabel, monthPrompts };
}
export const monthNames = Array.from({ length: 12 }, (_, i) =>
  new Date(2027, i, 1).toLocaleString("en", { month: "long" }),
);
export const pct = (a) =>
  a.length ? Math.round((100 * a.filter(Boolean).length) / a.length) : 0;
