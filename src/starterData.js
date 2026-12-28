// Starter content. It is shown on the public site until the admin has published programmes,
// and the admin can load it into Firestore with one click ("Load starter programmes").

const L = (en, te = "", kn = "") => ({ en, te, kn });

export const DEFAULT_FIELDS = { date: true, participants: true, gotra: false, notes: true };

const base = {
  status: "Published",
  mode: "register",
  registrationOpen: true,
  date: "",
  time: "",
  venue: "",
  performers: "",
  itemsToCarry: L(""),
  fields: { ...DEFAULT_FIELDS },
};

const P = (id, parentId, order, icon, title, description, extra = {}) => ({
  ...base,
  id,
  parentId,
  order,
  icon,
  title,
  description,
  ...extra,
});

export const STARTER_PROGRAMS = [
  P("volunteer-seva", "", 1, "🤝", L("Volunteer Seva", "స్వచ్ఛంద సేవ", "ಸ್ವಯಂಸೇವೆ"),
    L("Register to support event arrangements, devotee assistance and daily activities."), { mode: "volunteer" }),
  P("dhana", "", 2, "🙏", L("Dhana (Donations)", "దానం", "ದಾನ"),
    L("Learn about approved donation categories and ways to contribute to Chaturmasya Vratam."), { mode: "dhana" }),

  P("cultural-programmes", "", 3, "🎭", L("Cultural Programmes", "సాంస్కృతిక కార్యక్రమాలు", "ಸಾಂಸ್ಕೃತಿಕ ಕಾರ್ಯಕ್ರಮಗಳು"),
    L("Traditional spiritual and cultural programmes throughout the holy period. Choose a programme to see its schedule and register.")),
  P("sangeetha", "cultural-programmes", 1, "🎶", L("Sangeetha", "సంగీతం", "ಸಂಗೀತ"), L("Devotional and classical music programmes.")),
  P("bharatanatyam", "cultural-programmes", 2, "💃", L("Bharatanatyam", "భరతనాట్యం", "ಭರತನಾಟ್ಯ"), L("Classical dance programmes.")),
  P("nataka", "cultural-programmes", 3, "🎭", L("Nataka", "నాటకం", "ನಾಟಕ"), L("Devotional and traditional drama.")),
  P("harikatha", "cultural-programmes", 4, "📖", L("Harikatha", "హరికథ", "ಹರಿಕಥೆ"), L("Devotional storytelling with music.")),

  P("padapooja-mudra", "", 4, "🙏", L("Padapooja & Mudra Dharana", "పాదపూజ & ముద్రాధారణ", "ಪಾದಪೂಜೆ & ಮುದ್ರಾಧಾರಣೆ"),
    L("Pre-registration and information for devotees.")),
  P("nithya-homa", "", 5, "🔥", L("Nithya Homa", "నిత్య హోమం", "ನಿತ್ಯ ಹೋಮ"), L("Daily homa details and participation information.")),
  P("bhagavatha-108", "", 6, "📿", L("108 Bhagavatha Mangala Mahotsava", "108 భాగవత మంగళ మహోత్సవం", "108 ಭಾಗವತ ಮಂಗಳ ಮಹೋತ್ಸವ"),
    L("Participate in this special devotional observance.")),
  P("akhanda-hari-bhajane", "", 7, "🎶", L("Akhanda Hari Bhajane", "అఖండ హరి భజన", "ಅಖಂಡ ಹರಿ ಭಜನೆ"),
    L("Join devotional singing and bhajana activities.")),
  P("sesha-vastragalu", "", 8, "🪷", L("Sesha Vastragalu Sampoorna Seva", "శేష వస్త్రాల సంపూర్ణ సేవ", "ಶೇಷ ವಸ್ತ್ರಗಳ ಸಂಪೂರ್ಣ ಸೇವೆ"),
    L("Learn about this seva and its participation process.")),
  P("parayana-stotra", "", 9, "📖", L("Parayana & Stotra Seva", "పారాయణ & స్తోత్ర సేవ", "ಪಾರಾಯಣ & ಸ್ತೋತ್ರ ಸೇವೆ"),
    L("Explore parayana and stotra participation.")),

  P("shraddha-vidhi", "", 10, "🪔", L("Shraddha Vidhi", "శ్రాద్ధ విధి", "ಶ್ರಾದ್ಧ ವಿಧಿ"),
    L("Program details, participation guidance and registration. Choose Kshetra Vidhi or Kala Shraddha.")),
  P("kshetra-vidhi", "shraddha-vidhi", 1, "🪔", L("Kshetra Vidhi", "క్షేత్ర విధి", "ಕ್ಷೇತ್ರ ವಿಧಿ"),
    L("Register for Kshetra Vidhi."), { fields: { ...DEFAULT_FIELDS, gotra: true } }),
  P("kala-shraddha", "shraddha-vidhi", 2, "🪔", L("Kala Shraddha", "కాల శ్రాద్ధం", "ಕಾಲ ಶ್ರಾದ್ಧ"),
    L("Register for Kala Shraddha."), { fields: { ...DEFAULT_FIELDS, gotra: true } }),

  P("special-events", "", 11, "🌸", L("Special Events", "ప్రత్యేక కార్యక్రమాలు", "ವಿಶೇಷ ಕಾರ್ಯಕ್ರಮಗಳು"),
    L("Discover special religious observances, gatherings and announcements.")),
];

export const STARTER_SCHEDULE = [
  {
    id: "s1", order: 1, status: "Published",
    time: L("Morning", "ఉదయం", "ಬೆಳಿಗ್ಗೆ"),
    title: L("Nithya Homa", "నిత్య హోమం", "ನಿತ್ಯ ಹೋಮ"),
    note: L("Daily religious programme", "ప్రతిరోజూ ధార్మిక కార్యక్రమం", "ದೈನಂದಿನ ಧಾರ್ಮಿಕ ಕಾರ್ಯಕ್ರಮ"),
  },
  {
    id: "s2", order: 2, status: "Published",
    time: L("Morning", "ఉదయం", "ಬೆಳಿಗ್ಗೆ"),
    title: L("Pooja & Seva", "పూజ & సేవ", "ಪೂಜೆ & ಸೇವೆ"),
    note: L("As per approved schedule", "ఆమోదిత షెడ్యూల్ ప్రకారం", "ಅನುಮೋದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ"),
  },
  {
    id: "s3", order: 3, status: "Published",
    time: L("Afternoon", "మధ్యాహ్నం", "ಮಧ್ಯಾಹ್ನ"),
    title: L("Spiritual Discourses", "ఆధ్యాత్మిక ప్రవచనాలు", "ಆಧ್ಯಾತ್ಮಿಕ ಪ್ರವಚನಗಳು"),
    note: L("Details to be announced", "వివరాలు త్వరలో ప్రకటిస్తారు", "ವಿವರಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಕಟಿಸಲಾಗುವುದು"),
  },
  {
    id: "s4", order: 4, status: "Published",
    time: L("Evening", "సాయంత్రం", "ಸಂಜೆ"),
    title: L("Bhajane & Cultural Programmes", "భజనలు & సాంస్కృతిక కార్యక్రమాలు", "ಭಜನೆ & ಸಾಂಸ್ಕೃತಿಕ ಕಾರ್ಯಕ್ರಮಗಳು"),
    note: L("Programme timings to be confirmed", "కార్యక్రమ సమయాలు ధృవీకరించబడతాయి", "ಕಾರ್ಯಕ್ರಮದ ಸಮಯವನ್ನು ದೃಢೀಕರಿಸಲಾಗುವುದು"),
  },
];
