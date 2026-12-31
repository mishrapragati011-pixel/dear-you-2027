/**
 * ============================================================================
 * DEAR YOU — A Little Universe of Wishes (New Year 2027)
 * ============================================================================
 * All personalised friend data, New Year wishes, funny friendship messages,
 * and virtual gift contents live in this file — separate from UI logic.
 *
 * HOW TO ADD A REAL FRIEND:
 * Copy the template below and paste it inside `window.FRIENDS_DATA = [ ... ]`.
 *
 * TEMPLATE:
 * {
 *   id: "unique-id",
 *   name: "Friend's Name",
 *   initial: "F",               // Displayed on the golden wax seal
 *   starLabel: "North Star",    // Short badge under the friend's name
 *   starSymbol: "polaris",      // "polaris" | "nova" | "crescent" | "constellation" | "comet"
 *   accent: "#f2d28b",          // Subtle card glow color (hex)
 *
 *   letter: {
 *     greeting: "Dear Friend's Name,",
 *     paragraphs: [
 *       "Write your first heartfelt paragraph here.",
 *       "Add as many short paragraphs as you like."
 *     ],
 *     closing: "With all my warmth,",
 *     signature: "Your Name"
 *   },
 *
 *   wish: {
 *     word: "Wonder",
 *     text: "Write a personal 2027 wish just for them here.",
 *     blessing: "Here is to bright skies and gentle landings in 2027."
 *   },
 *
 *   // Optional: personal extra wishes mixed into their Wish Collection deck
 *   extraWishes: [
 *     // { category: "Just For You", text: "A personal bonus wish." }
 *   ],
 *
 *   // Optional: override any of the 3 virtual gift messages for this friend
 *   gifts: {
 *     // happiness: { message: "..." },
 *     // reality: { message: "..." },
 *     // magic: { message: "...", perks: ["...", "..."] }
 *   },
 *
 *   // Leave [] to hide the Polaroid gallery automatically,
 *   // or place photos in assets/images/ and reference them here:
 *   memories: []
 * }
 * ============================================================================
 */

window.UNIVERSE_CONFIG = {
  senderName: "", // Add your name (e.g., "Aarav") to show on the ending dedication
  fromYear: "2026",
  toYear: "2027",

  // Optional custom audio file path (e.g., "assets/audio/music.mp3").
  // Leave empty ("") to use the built-in Web Audio celestial ambient music.
  customAudioSrc: "",

  // Label shown under the title on the Welcome screen
  welcomeSubtitle: "A little universe of wishes"
};

// ----------------------------------------------------------------------------
// 1. NEW YEAR 2027 WISH COLLECTION (20 unique wishes across categories)
// Displayed one at a time with zero repeats in a single session.
// ----------------------------------------------------------------------------
window.WISH_COLLECTION = [
  // Emotional & Motivational
  {
    category: "Self-Love",
    text: "May you become proud of the person you are becoming."
  },
  {
    category: "Dreams & Opportunities",
    text: "May the things you once prayed for become part of your everyday life."
  },
  {
    category: "Peace",
    text: "May you find peace in places where you once felt lost."
  },
  {
    category: "Confidence",
    text: "May you have the courage to begin again whenever life asks you to."
  },
  {
    category: "Happiness",
    text: "May December 2027 find you happier, stronger and closer to your dreams."
  },
  {
    category: "Happiness",
    text: "May 2027 surprise you with beautiful things you never knew you needed."
  },
  {
    category: "Success",
    text: "May your efforts turn into achievements, your dreams into reality and your doubts into confidence."
  },
  {
    category: "Peace",
    text: "I hope you find happiness in little things, courage in difficult moments and peace in every new beginning."
  },
  {
    category: "Friendship",
    text: "May this year bring you people who feel like sunshine and moments worth remembering."
  },
  {
    category: "Adventures",
    text: "Here's to unexpected opportunities, spontaneous adventures and countless reasons to smile."
  },
  {
    category: "Self-Love",
    text: "May you grow without losing your softness, succeed without losing yourself and shine in your own beautiful way."
  },
  {
    category: "Confidence",
    text: "I hope December 2027 finds you proud of everything you were brave enough to begin."
  },

  // Funny Friendship Wishes
  {
    category: "Funny Friendship",
    text: "May your Wi-Fi be strong, your bank balance stronger and your problems weaker."
  },
  {
    category: "Funny Friendship",
    text: "May you finally achieve your goals instead of just adding them to your vision board."
  },
  {
    category: "Funny Friendship",
    text: "May 2027 bring you success, happiness and the ability to reply to messages on time."
  },
  {
    category: "Funny Friendship",
    text: "May your salary increase faster than your screen time."
  },
  {
    category: "Funny Friendship",
    text: "Less drama, more money, better sleep and unlimited food. That's the plan."
  },
  {
    category: "Funny Friendship",
    text: "May all your 2027 problems be as temporary as your New Year resolutions."
  },
  {
    category: "Funny Friendship",
    text: "Hope you become rich enough to say 'Let's go on a trip' without checking your balance."
  },
  {
    category: "Funny Friendship",
    text: "May your coffee stay hot, your phone stay above 80%, and every 'quick meeting' actually be quick."
  }
];

// Kept as a gentle reminder shown after all wishes in the session are viewed
window.WISH_REMINDER = {
  heading: "One little reminder before you go...",
  text: "You deserve all the happiness, love, success and beautiful surprises that life has waiting for you. Never forget how special you are. Here's to a beautiful 2027. ❤️"
};

// ----------------------------------------------------------------------------
// 2. THREE VIRTUAL GIFT BOXES
// Each friend can also override these using `friend.gifts` in FRIENDS_DATA.
// ----------------------------------------------------------------------------
window.VIRTUAL_GIFTS = [
  {
    id: "happiness",
    title: "A Little Happiness ❤️",
    shortLabel: "Gift One",
    tag: "Heartfelt Note",
    accent: "#f4a7b9",
    message:
      "If I could wrap one thing up for your 2027, it would be quiet, effortless happiness — the kind that shows up in late-night laughs, warm mornings, proud little milestones, and people who genuinely appreciate your heart. May this year be gentle with you and generous with its joy."
  },
  {
    id: "reality",
    title: "A Little Reality Check 😂",
    shortLabel: "Gift Two",
    tag: "Friendly Roast",
    accent: "#c4b5fd",
    // Picks one at random on open (fresh laugh every replay!)
    messages: [
      "Friendly reminder for 2027: buying a new notebook will not magically fix your schedule, 'I'll sleep early tonight' is still a lie, and yes, you really do need to drink some water right now.",
      "Official 2027 forecast: 90% chance of saying 'no more impulsive purchases', 100% chance of clicking Add to Cart anyway, and still being one of the coolest people around.",
      "Here's to 2027 — where we finally leave the toxic habits behind... except overthinking text messages and saying 'I'm 5 minutes away' while still at home."
    ]
  },
  {
    id: "magic",
    title: "A Little Magic ✨",
    shortLabel: "Gift Three",
    tag: "Imaginary Golden Pass",
    accent: "#f8e2a6",
    message:
      "Congratulations! You have unlocked the official 2027 Infinite Magic Pass. Redeem any or all of the following immediately:",
    perks: [
      "Unlimited money with zero guilt about spontaneous treats",
      "Instant vacation tickets whenever Monday feels rude",
      "Unstoppable good luck on every brave risk you take",
      "Zero stress, zero awkward small talk, and 100% peaceful sleep"
    ]
  }
];

// ----------------------------------------------------------------------------
// 3. REAL FRIENDS LIST (Add your actual friends here using the template above)
// ----------------------------------------------------------------------------
window.FRIENDS_DATA = [];
