/**
 * Invitation Configuration
 * ------------------------
 * Single source of truth for all event details, text, feature flags,
 * media paths, and theme colors. All text values are rendered safely
 * via textContent (never unsafe HTML).
 */
window.INVITATION_CONFIG = {
  theme: "ruby",
  language: "en",
  direction: "ltr",

  colors: {
    bgPrimary: "",
    bgSecondary: "",
    accent: "",
    gold: "",
    paper: "",
    inkOnDark: "",
    inkOnPaper: ""
  },

  couple: {
    groomName: "Roopesh",
    brideName: "Anitha",
    displayOrder: "groomFirst",
    conjunction: "&"
  },

  event: {
    typeLabel: "The Wedding Celebration",
    invitationLine: "Together with their families",
    inviteSubtitle: "invite you to celebrate their wedding",
    date: "2026-12-28",
    startTime: "09:00",
    endTime: "11:30",
    timeZone: "Asia/Kolkata",
    timeZoneLabel: "IST",
    weekStartsOn: 0,
    calendarTitle: "Wedding of Roopesh & Anitha",
    calendarDescription:
      "Join us in celebrating the wedding of Roopesh and Anitha at Prince of Peace Church and Yazhi-The Grand Koodal (Yazhi Mahal), Kalavasal."
  },

  // Dual Venue Showcase (with generated editorial vignettes)
  venue: {
    enabled: true,
    sectionEyebrow: "Sacred & Celebratory Settings",
    sectionTitle: "Wedding Venues",
    sectionNote: "Join us across two cherished gatherings as we unite in love and celebration.",
    name: "Yazhi Mahal",
    address: "Kalavasal",
    mapButtonLabel: "Open map",
    embedUrl: "",
    items: [
      {
        badge: "27 Dec · 7:00 PM & 28 Dec · 11:00 AM",
        name: "Yazhi-The Grand Koodal",
        address: "Yazhi Mahal, Kalavasal",
        note: "Evening reception celebrations on 27 December, followed by the wedding reception and celebratory feast on 28 December.",
        image: "assets/yazhi-mahal.jpg",
        imageAlt: "Yazhi-The Grand Koodal (Yazhi Mahal) wedding venue in Kalavasal",
        mapUrl: ""
      },
      {
        badge: "28 Dec · 9:00 AM",
        name: "Prince of Peace Church",
        address: "Church Wedding Ceremony",
        note: "Sacred morning marriage vows and holy matrimony as our families gather in prayer and blessing.",
        image: "assets/venue-church.jpg?v=14",
        imageAlt: "Prince of Peace Church wedding ceremony venue",
        mapUrl: "https://maps.app.goo.gl/AdoLTupp4ENTpBqA8?g_st=ic"
      }
    ]
  },

  media: {
    stageCoupleImage: "assets/stage-couple.jpg",
    stageCoupleAlt: "Roopesh and Anitha beneath a warm stage spotlight",
    silkBackdropImage: "assets/silk-backdrop.jpg",
    openingVideo: "",
    posterImage: "",
    posterAlt: "Wedding invitation cover for Roopesh and Anitha",
    musicSrc: "",
    musicTitle: "Ceremonial instrumental"
  },

  opening: {
    topNotice: "",
    crestLabel: "The Wedding Invitation",
    monogram: "R & A",
    coupleLine: "Roopesh & Anitha",
    dateLine: "",
    promptTitle: "",
    promptSub: "Click below to explore",
    openButtonLabel: "Open invitation",
    skipButtonLabel: "Skip"
  },

  hero: {
    scrollCueLabel: "Scroll down"
  },

  letter: {
    eyebrow: "A Personal Note",
    salutation: "Dear family and friends",
    paragraphs: [
      "We have waited for this day for a long time and we would love to spend it with the people we hold closest.",
      "Please join us for a celebration of sacred vows, music, warmth, and joy at Yazhi Mahal, Kalavasal and Prince of Peace Church as we promise each other forever."
    ],
    closingPhrase: "With love,",
    signature: "Roopesh & Anitha",
    familiesLine: "& Families"
  },

  // Simple Ivory Fine Stationery Save the Date
  dateSection: {
    eyebrow: "Save the date",
    sectionTitle: "",
    sealCode: "28 · XII · 26",
    eveLabel: "27 Dec · 7:00 PM · Reception",
    dayLabel: "28 Dec · 9:00 AM · Church Wedding",
    addToCalendarLabel: "Add to calendar",
    countdownLabels: {
      days: "Days",
      hours: "Hours",
      minutes: "Mins",
      seconds: "Secs"
    },
    eventDayMessage: "Today we celebrate together.",
    pastEventMessage: "Celebrated with gratitude and joy."
  },

  // Editorial Chaptered Wedding Itinerary
  schedule: {
    enabled: true,
    eyebrow: "Celebration Timeline",
    sectionTitle: "Two Days of Joy",
    note: "From our evening welcome at Yazhi Mahal to sacred vows at Prince of Peace Church.",
    items: [
      {
        stepNum: "01",
        icon: "lantern",
        dayLabel: "27 December · Evening",
        time: "7:00 PM",
        title: "Reception Function",
        venue: "Yazhi Mahal, Kalavasal",
        description: "Evening reception celebrations, music, and warm welcomes with family and friends."
      },
      {
        stepNum: "02",
        icon: "church",
        dayLabel: "28 December · Morning",
        time: "9:00 AM",
        title: "Church Wedding",
        venue: "Prince of Peace Church",
        description: "Sacred marriage vows and holy matrimony in prayer and blessing."
      },
      {
        stepNum: "03",
        icon: "garland",
        dayLabel: "28 December · Late Morning",
        time: "11:00 AM",
        title: "Wedding Reception",
        venue: "Yazhi Mahal, Kalavasal",
        description: "Joyful celebratory reception following the morning ceremony."
      },
      {
        stepNum: "04",
        icon: "blessings",
        dayLabel: "28 December · Midday",
        time: "12:00 PM",
        title: "Blessings & Portraits",
        venue: "Yazhi Mahal, Kalavasal",
        description: "Heartfelt blessings, family portraits, and the wedding feast."
      }
    ]
  },

  // Humble Wishes & Blessings (with celebratory gift shower)
  wishes: {
    enabled: true,
    eyebrow: "With Humble Gratitude",
    sectionTitle: "Your Presence Is Our Dearest Blessing",
    body: "With humble hearts, we ask for nothing more than the grace of your presence, your prayers, and your warm smiles as we step into married life together. Your kindness and blessings are the truest gift our families could ever receive.",
    footnote: "No boxed gifts are needed — only your heartfelt wishes and presence."
  },

  // Optional Guest Replies / RSVP (omitted by default when no endpoint is supplied)
  rsvp: {
    enabled: false,
    demoMode: false,
    endpoint: "",
    eyebrow: "Guest Reply",
    sectionTitle: "Kindly Reply",
    intro: "Please let us know whether you will be able to join us.",
    floatingButtonLabel: "Reply",
    submitLabel: "Send reply",
    sendingLabel: "Sending...",
    retryLabel: "Try again",
    fields: {
      nameLabel: "Full name",
      namePlaceholder: "Your name",
      attendanceLabel: "Will you attend?",
      attendingYes: "Joyfully accepts",
      attendingNo: "Regretfully declines",
      guestsLabel: "Number of guests",
      notesLabel: "Message or dietary notes (optional)",
      notesPlaceholder: "A note for Roopesh & Anitha"
    },
    messages: {
      nameRequired: "Please enter your name.",
      attendanceRequired: "Please select whether you will attend.",
      success: "Thank you. Your reply has been received.",
      demoNotice:
        "Preview mode only — no server endpoint is configured, so replies are not collected or stored.",
      networkError:
        "We could not send your reply right now. Your details are still here — please try again."
    }
  },

  closing: {
    eyebrow: "With Love & Gratitude",
    message: "We look forward with full hearts to celebrating these sacred days alongside you.",
    signOff: "Roopesh & Anitha",
    familiesLine: "& Families",
    complimentsLabel: "With Best Compliments",
    complimentsNames: "PPA Vegetables, MNS Vegetable Mart & AVGA Firms"
  },

  ui: {
    musicPlayLabel: "Play background music",
    musicMuteLabel: "Mute background music",
    musicUnmuteLabel: "Unmute background music",
    calendarFileName: "roopesh-anitha-wedding.ics"
  }
};
