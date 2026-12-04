// The twelve AgroHaven app features shown on the runway. All readings are sample data that follow
// one garden story: Tower A (basil day 18, lettuce day 24, tank 72%), Tower B (mint, needs water),
// Tower C (being set up). The app isn't in the stores yet, so every screen is labelled a preview.

export type Tone = "ok" | "soon" | "water" | "muted";
export type Row = {
  label: string;
  detail?: string;
  pill?: string;
  tone?: Tone;
  value?: string;
  toggle?: boolean;
  done?: boolean;
};
export type PinTarget = number | "gauge" | "chart" | "tank";
export type Screen = {
  name: string;
  kind: "list" | "rows" | "steps";
  gauge?: { value: number; label: string; tone?: "water" | "light" | "ok" };
  chart?: number[];
  tank?: number;
  rows: Row[];
  // numbered pins on the screen, one per panel row (in order): a row index, or the gauge/chart/tank.
  // Pinned elements are what the active phone brings forward for a closer look.
  pins: PinTarget[];
};
export type Feature = {
  title: string;
  heading: string; // what the grower does, for the showcase column
  summary: string; // one short sentence
  actions: [string, string, string]; // one-line actions
  hint: string; // one short, useful caption
  caption: string;
  color: string; // the feature colour from the guides, used for the phone case
  screen: Screen;
  sections: [string, string][];
  connection?: {
    art: "tank" | "controls" | "alert";
    hardware: string;
    explanation: string;
  };
};

export const FEATURES: Feature[] = [
  {
    title: "Set Up",
    heading: "Set up your tower",
    summary:
      "The app guides you from placing your tower to adding your first seedlings.",
    actions: [
      "Find a spot near an outlet",
      "Fill the tank and add nutrients",
      "Plug in and start the light cycle",
    ],
    hint: "Get a new tower growing in four steps.",
    caption:
      "Place the tower, add water and nutrients, plug it in. The app walks you through each step and ticks it off.",
    color: "#d9cfb6",
    screen: {
      name: "Tower C setup",
      pins: [0, 1, 2],
      kind: "steps",
      rows: [
        {
          label: "Place the tower",
          detail: "Near a normal socket",
          done: true,
        },
        { label: "Fill the tank", detail: "Water + nutrient pack", done: true },
        { label: "Plug in", detail: "LED cycle starts", done: true },
        { label: "Add seedlings", detail: "Into the grow ports" },
      ],
    },
    sections: [
      [
        "Place the tower",
        "Pick an indoor spot near a normal socket. The tower needs no soil.",
      ],
      [
        "Water & nutrients",
        "Fill the tank and add the nutrient pack before the first planting.",
      ],
      [
        "Power on",
        "Plug in and the full-spectrum LEDs start their day and night cycle.",
      ],
    ],
  },
  {
    title: "My Garden",
    connection: {
      art: "tank",
      hardware: "Water-level sensor",
      explanation: "The tower sends its tank reading to My Garden so you can check the water while looking through your plants.",
    },
    heading: "See your whole garden",
    summary:
      "Every plant, its tower and its day count, with a clear status for each.",
    actions: [
      "Check each plant’s status",
      "See how long it’s been growing",
      "Spot what needs you today",
    ],
    hint: "See how each plant is doing at a glance.",
    caption:
      "See every plant, its tower and how many days it has grown, with a clear status for each one.",
    color: "#4f8a3c",
    screen: {
      name: "My Garden",
      pins: [0, 1, 2],
      kind: "list",
      tank: 72,
      rows: [
        {
          label: "Basil",
          detail: "Tower A · Day 18",
          pill: "Healthy",
          tone: "ok",
        },
        {
          label: "Lettuce",
          detail: "Tower A · Day 24",
          pill: "Harvest soon",
          tone: "soon",
        },
        {
          label: "Mint",
          detail: "Tower B · Day 9",
          pill: "Refill water",
          tone: "water",
        },
      ],
    },
    sections: [
      [
        "Plant status",
        "Each plant shows Healthy, Harvest soon or a task that needs you.",
      ],
      ["Day count", "See how many days each crop has been growing."],
      [
        "Towers",
        "Plants are grouped by tower, so you know where each one lives.",
      ],
    ],
  },
  {
    title: "Planting",
    heading: "Plant your next seedling",
    summary:
      "Pick herbs or leafy greens and note which grow port each one goes into.",
    actions: [
      "Choose basil, mint or lettuce",
      "Pick a free grow port",
      "Log it in the right tower",
    ],
    hint: "Know where each seedling goes next.",
    caption:
      "Choose herbs and leafy greens and note which grow port each seedling goes into.",
    color: "#8fb04a",
    screen: {
      name: "Planting",
      pins: [0, 3],
      kind: "list",
      rows: [
        {
          label: "Basil",
          detail: "Port 1 · Tower A",
          pill: "Planted",
          tone: "ok",
        },
        {
          label: "Lettuce",
          detail: "Port 2 · Tower A",
          pill: "Planted",
          tone: "ok",
        },
        {
          label: "Mint",
          detail: "Port 1 · Tower B",
          pill: "Planted",
          tone: "ok",
        },
        {
          label: "New basil",
          detail: "Port 3 · Tower A",
          pill: "Next",
          tone: "water",
        },
      ],
    },
    sections: [
      ["Crop picker", "Start with easy crops like basil, mint and lettuce."],
      [
        "Grow ports",
        "Seedlings sit in open grow ports — no soil to buy or replace.",
      ],
    ],
  },
  {
    title: "Water Tank",
    connection: {
      art: "tank",
      hardware: "Water-level sensor",
      explanation: "The sensor measures how much water is in the reservoir. The tower sends that reading to the app, where it appears on the tank gauge.",
    },
    heading: "Keep the tank topped up",
    summary: "See the tank level at a glance and refill before it runs low.",
    actions: [
      "Check the level any time",
      "Get a reminder to refill",
      "Reuse water in a closed loop",
    ],
    hint: "See when your tank needs a refill.",
    caption:
      "Check the tank level at a glance and get a reminder to refill before it runs low.",
    color: "#5d9aa3",
    screen: {
      name: "Tower A water",
      pins: ["gauge", 0, 1],
      kind: "rows",
      gauge: { value: 72, label: "Tank level", tone: "water" },
      rows: [
        { label: "Refill in", value: "About 4 days" },
        { label: "Loop", value: "Recirculating" },
        { label: "Tower B", value: "Refill now" },
      ],
    },
    sections: [
      ["Tank level", "The tank level is always one tap away."],
      ["Refill reminders", "Get told to top up before the tank runs low."],
      [
        "Closed loop",
        "Unused water flows back to the tank — up to 90% less water than soil.",
      ],
    ],
  },
  {
    title: "Nutrients",
    heading: "Stay on top of nutrients",
    summary: "Get a nudge when it’s time for a nutrient check.",
    actions: [
      "See when you last checked",
      "Know when the next check is due",
      "Turn reminders on or off",
    ],
    hint: "Know when the next nutrient check is due.",
    caption:
      "Get a nudge when it's time for a nutrient check, so your plants keep getting what they need.",
    color: "#c9962f",
    screen: {
      name: "Nutrients",
      pins: [1, 2, 3],
      kind: "rows",
      rows: [
        { label: "Last check", value: "4 days ago" },
        { label: "Next check", value: "In 3 days" },
        { label: "Nutrient pack", value: "Added" },
        { label: "Reminders", toggle: true },
      ],
    },
    sections: [
      [
        "Nutrient checks",
        "See when you last checked and when the next check is due.",
      ],
      [
        "Nutrient pack",
        "Know when the nutrient pack has been added to the tank.",
      ],
      ["Check reminders", "Turn reminders on and the app keeps track for you."],
    ],
  },
  {
    title: "Lighting",
    connection: {
      art: "controls",
      hardware: "Grow-light controller",
      explanation: "Set the brightness and light hours in the app. The tower’s controller applies those settings to its grow lights.",
    },
    heading: "Set your grow lights",
    summary:
      "Choose when the full-spectrum LEDs turn on and off, and how bright they are.",
    actions: [
      "Set day and night times",
      "Adjust the brightness",
      "Leave the cycle to run",
    ],
    hint: "See when your grow lights turn on and off.",
    caption:
      "Set day and night timers and adjust the brightness of the full-spectrum LEDs.",
    color: "#d8b41a",
    screen: {
      name: "Lighting",
      pins: [2, "gauge"],
      kind: "rows",
      gauge: { value: 80, label: "Brightness", tone: "light" },
      rows: [
        { label: "Lights on", value: "06:00" },
        { label: "Lights off", value: "22:00" },
        { label: "Day/night timer", toggle: true },
      ],
    },
    sections: [
      [
        "Day/night timer",
        "A steady day and night cycle, set once and left to run.",
      ],
      ["Brightness", "Turn the low-heat LEDs up or down to suit your room."],
    ],
  },
  {
    title: "Growth",
    heading: "Watch your crops grow",
    summary: "Follow each crop from seedling to harvest, day by day.",
    actions: [
      "See growth week by week",
      "Know each plant’s stage",
      "Catch a struggling plant early",
    ],
    hint: "Follow each crop from seedling to harvest.",
    caption:
      "Follow each crop from seedling to harvest and see how it's coming along over time.",
    color: "#3a5a40",
    screen: {
      name: "Growth",
      pins: ["chart", 0, 1],
      kind: "rows",
      chart: [14, 20, 27, 35, 44, 54, 66, 80],
      rows: [
        { label: "Lettuce", value: "Day 24" },
        { label: "Basil", value: "Day 18" },
        { label: "Mint", value: "Day 9" },
      ],
    },
    sections: [
      [
        "Growth chart",
        "A simple view of how each crop is growing week by week.",
      ],
      ["Growth stages", "See whether a plant is a seedling, growing or ready."],
      [
        "Health check",
        "Spot a plant that needs attention before it struggles.",
      ],
    ],
  },
  {
    title: "Smart Alerts",
    connection: {
      art: "alert",
      hardware: "Water-level sensor",
      explanation: "When the tower reports a low tank level, the app can send a refill alert so you know the tower needs water.",
    },
    heading: "Get a nudge when it matters",
    summary: "Alerts tell you when to refill water or check nutrients.",
    actions: [
      "Refill reminders",
      "Nutrient check reminders",
      "Harvest-soon notices",
    ],
    hint: "Get told when water or nutrients need you.",
    caption:
      "Notifications tell you when to refill water or check nutrients, so nothing gets missed.",
    color: "#d9792a",
    screen: {
      name: "Alerts",
      pins: [0, 1, 2],
      kind: "list",
      rows: [
        {
          label: "Refill water",
          detail: "Tower B · now",
          pill: "Now",
          tone: "water",
        },
        {
          label: "Nutrient check",
          detail: "Due in 3 days",
          pill: "Soon",
          tone: "soon",
        },
        {
          label: "Lettuce",
          detail: "Harvest soon",
          pill: "Tower A",
          tone: "ok",
        },
      ],
    },
    sections: [
      ["Refill alerts", "A heads-up when the tank needs water."],
      ["Nutrient alerts", "A reminder when a nutrient check is due."],
      ["Harvest alerts", "Know when a crop is almost ready to pick."],
    ],
  },
  {
    title: "Remote Schedules",
    connection: {
      art: "controls",
      hardware: "Tower controller",
      explanation: "Change the light or feed schedule in the app. The tower receives the new times and follows that schedule.",
    },
    heading: "Change schedules from anywhere",
    summary: "Adjust light and feed times without standing next to the tower.",
    actions: [
      "Move the light hours",
      "Change how often it feeds",
      "Do it from wherever you are",
    ],
    hint: "Change light and feed times from anywhere.",
    caption:
      "Change light and feed schedules from wherever you are, not just next to the tower.",
    color: "#577590",
    screen: {
      name: "Schedules",
      pins: [0, 2],
      kind: "rows",
      rows: [
        { label: "Lights on", value: "06:00" },
        { label: "Lights off", value: "22:00" },
        { label: "Feed", value: "Every 2 days" },
        { label: "Remote changes", toggle: true },
      ],
    },
    sections: [
      ["Light schedule", "Move the light hours from your phone."],
      ["Feed schedule", "Adjust how often water and nutrients are fed."],
    ],
  },
  {
    title: "Harvest",
    heading: "Know when to harvest",
    summary: "See which crops are ready to pick next.",
    actions: [
      "See what’s ready soon",
      "Plan your next picking",
      "Replant and keep growing",
    ],
    hint: "See which crops are ready to pick.",
    caption:
      "See which crops are ready to pick and keep fresh food coming all year round.",
    color: "#a88a4f",
    screen: {
      name: "Harvest",
      pins: [0, 1, 2],
      kind: "list",
      rows: [
        {
          label: "Lettuce",
          detail: "Day 24 · Tower A",
          pill: "Harvest soon",
          tone: "soon",
        },
        {
          label: "Basil",
          detail: "Day 18 · Tower A",
          pill: "Growing",
          tone: "muted",
        },
        {
          label: "Mint",
          detail: "Day 9 · Tower B",
          pill: "Growing",
          tone: "muted",
        },
      ],
    },
    sections: [
      ["Ready to pick", "Crops that are ready are listed first."],
      ["Harvest soon", "See what is coming up next."],
      [
        "Year-round",
        "Indoors, the season never ends — replant and keep going.",
      ],
    ],
  },
  {
    title: "Multi-Tower",
    connection: {
      art: "alert",
      hardware: "Connected towers",
      explanation: "Each tower reports its own tank level. The app keeps the readings with their towers so you can see which one needs a refill.",
    },
    heading: "Run several towers",
    summary:
      "Look after every tower from one app, at home, at school or in a community garden.",
    actions: [
      "See all towers at once",
      "Spot the one that needs water",
      "Add a tower as you grow",
    ],
    hint: "Check every tower from one screen.",
    caption:
      "Look after several towers from one app — for bigger homes, schools and community gardens.",
    color: "#2a9d8f",
    screen: {
      name: "Towers",
      pins: [2, 0, 1],
      kind: "list",
      rows: [
        {
          label: "Tower A",
          detail: "Basil, Lettuce",
          pill: "Healthy",
          tone: "ok",
        },
        { label: "Tower B", detail: "Mint", pill: "Refill", tone: "water" },
        { label: "Tower C", detail: "Setting up", pill: "3/4", tone: "muted" },
      ],
    },
    sections: [
      ["Add a tower", "Grow your garden one tower at a time."],
      [
        "For communities",
        "Schools and community gardens can follow many towers together.",
      ],
      ["Plant monitoring", "Keep an eye on every plant across every tower."],
    ],
  },
  {
    title: "Impact",
    heading: "See the difference",
    summary: "Track the water you save and the food you grow at home.",
    actions: [
      "Use up to 90% less water",
      "Grow without pesticides",
      "Eat food grown where you live",
    ],
    hint: "See the water your garden saves.",
    caption:
      "See the difference indoor growing makes: less water, no pesticides and food grown where it's eaten.",
    color: "#264653",
    screen: {
      name: "Impact",
      pins: ["gauge", 1],
      kind: "rows",
      gauge: { value: 90, label: "Less water", tone: "water" },
      rows: [
        { label: "Pesticides", value: "None" },
        { label: "Food miles", value: "Grown at home" },
        { label: "Harvests", value: "Year-round" },
      ],
    },
    sections: [
      ["Water saved", "Up to 90% less water than growing in soil."],
      ["Food miles", "Fresh food grown right where it's eaten."],
    ],
  },
];
