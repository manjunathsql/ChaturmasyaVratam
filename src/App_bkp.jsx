
import { useState } from "react";
import "./index.css";

const programs = [
  
  {
    icon: "🤝",
    title: "Volunteer Seva",
    description:
      "Register to support event arrangements, devotee assistance and daily activities.",
    category: "Volunteer",
  },
  {
    icon: "💵",
    title: "Dhana (Donations)",
    description:
      "Learn about approved donation categories and ways to contribute to Chaturmasya Vratam.",
    category: "Donation",
  },
  {
    icon: "👩🏾‍🤝‍👩🏼",
    title: "Cultural programmes",
    description:
      "Support traditional spiritual and cultural expressions hosted throughout the holy period.",
    category: "Cultural programmes",
  },
  {
    icon: "🙏",
    title: "Padapooja & Mudra Dharana",
    description: "Pre-registration and information for devotees.",
    category: "Seva",
  },
  {
    icon: "🔥",
    title: "Nithya Homa",
    description: "Daily homa details and participation information.",
    category: "Seva",
  },
  {
    icon: "📿",
    title: "108 Bhagavatha Mangala Mahotsava",
    description: "Participate in this special devotional observance.",
    category: "Special Seva",
  },
  {
    icon: "🎶",
    title: "Akhanda Hari Bhajane",
    description: "Join devotional singing and bhajana activities.",
    category: "Devotional",
  },
  {
    icon: "🪷",
    title: "Sesha Vastragalu Sampoorna Seva",
    description: "Learn about this seva and its participation process.",
    category: "Seva",
  },
  {
    icon: "📖",
    title: "Parayana & Stotra Seva",
    description: "Explore parayana and stotra participation.",
    category: "Devotional",
  },
  
  {
    icon: "🪔",
    title: "Shraddha Vidhi",
    description: "Program details, participation guidance and registration information.",
    category: "Religious Ceremony",
  },
  {
    icon: "🌸",
    title: "Special Events",
    description: "Discover special religious observances, gatherings and announcements.",
    category: "Special Program",
  },

];

const schedule = [
  { time: "Morning", title: "Nithya Homa", note: "Daily religious program" },
  { time: "Morning", title: "Pooja & Seva", note: "As per approved schedule" },
  {
    time: "Afternoon",
    title: "Spiritual Discourses",
    note: "Details to be announced",
  },
  {
    time: "Evening",
    title: "Bhajane & Cultural Programs",
    note: "Program timings to be confirmed",
  },
];

function VolunteerRegistration({ onBack }) {
  const [form, setForm] = useState({
    name: "",
    age: "",
    city: "",
    mobile: "",
    sevaDate: "",
    participation: "Individual",
    groupName: "",
    groupSize: "2",
  });

  const [submitted, setSubmitted] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(form.mobile)) {
      alert("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (Number(form.age) < 18 || Number(form.age) > 100) {
      alert("For this initial form, volunteers must be 18–100 years old.");
      return;
    }

    if (form.participation === "Group" && !form.groupName.trim()) {
      alert("Please enter the group name.");
      return;
    }

    // Temporary frontend demonstration.
    // Firebase storage and admin approval will be implemented next.
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <section className="volunteer-form-section section">
        <div className="registration-result">
          <div className="result-icon">🙏</div>
          <span className="eyebrow">Registration Status</span>
          <h1>Registration Pending Approval</h1>
          <p>
            Thank you, {form.name}, for your interest in volunteering
            for Chaturmasya Vratam.
          </p>
          <p>
            Your registration details have been submitted in this
            preview. Once the website is connected to the database,
            your request will be reviewed by the authorized group
            administrator.
          </p>
          <div className="pending-badge">Pending Admin Approval</div>
          <p className="important-note">
            Please wait for official confirmation. Registration alone
            does not authorize participation in seva.
          </p>
          <button className="primary-button" onClick={onBack}>
            Return to Website
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="volunteer-form-section section">
      <div className="section-heading">
        <span className="eyebrow">Serve with Devotion</span>
        <h1>Volunteer Seva Registration</h1>
        <p>
          Submit your details and preferred seva date. Your request
          will remain pending until an authorized group administrator
          reviews it.
        </p>
      </div>

      <form className="volunteer-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Volunteer Name *
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="Enter full name"
              maxLength={100}
              autoComplete="name"
              required
            />
          </label>

          <label>
            Age *
            <input
              type="number"
              name="age"
              value={form.age}
              onChange={updateField}
              min="18"
              max="100"
              placeholder="Enter age"
              required
            />
          </label>

          <label>
            City *
            <input
              name="city"
              value={form.city}
              onChange={updateField}
              placeholder="Enter city"
              maxLength={100}
              autoComplete="address-level2"
              required
            />
          </label>

          <label>
            Mobile Number *
            <input
              type="tel"
              name="mobile"
              value={form.mobile}
              onChange={updateField}
              placeholder="10-digit mobile number"
              inputMode="numeric"
              maxLength={10}
              pattern="[6-9][0-9]{9}"
              title="Enter a valid 10-digit Indian mobile number"
              autoComplete="tel-national"
              required
            />
          </label>

          <label>
            Preferred Seva Date *
            <input
              type="date"
              name="sevaDate"
              value={form.sevaDate}
              onChange={updateField}
              min={new Date().toLocaleDateString("en-CA")}
              required
            />
          </label>

          <label>
            Participation Type *
            <select
              name="participation"
              value={form.participation}
              onChange={updateField}
              required
            >
              <option value="Individual">Individual</option>
              <option value="Group">Group</option>
            </select>
          </label>

          {form.participation === "Group" && (
            <>
              <label>
                Group Name *
                <input
                  name="groupName"
                  value={form.groupName}
                  onChange={updateField}
                  placeholder="Enter group name"
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Number of Volunteers *
                <input
                  type="number"
                  name="groupSize"
                  value={form.groupSize}
                  onChange={updateField}
                  min="2"
                  max="100"
                  required
                />
              </label>
            </>
          )}
        </div>

        <div className="approval-notice">
          <strong>Important: Admin approval is required</strong>
          <p>
            This is a request to volunteer, not a confirmed assignment.
            Please wait until the authorized group administrator
            approves your registration.
          </p>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onBack}
          >
            Cancel
          </button>
          <button type="submit" className="primary-button">
            Submit Registration →
          </button>
        </div>
      </form>
    </section>
  );
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("home");

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="website">
      <div className="announcement">
        🙏 Welcome to the official Chaturmasya Vratam website 🙏
      </div>

      <header className="header">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
          <span className="brand-icon">🪷</span>
          <span>
            <strong>Chaturmasya Vratam</strong>
            <small>Bhakti · Seva · Dharma</small>
          </span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        
<nav className={menuOpen ? "nav nav-open" : "nav"}>
  <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
  <a href="#programs" onClick={() => setMenuOpen(false)}>Sevas & Programs</a>
  <a href="#schedule" onClick={() => setMenuOpen(false)}>Schedule</a>
  <a href="#volunteers" onClick={() => setMenuOpen(false)}>Volunteers</a>
  <a href="#donations" onClick={() => setMenuOpen(false)}>Dhana</a>
  <button className="nav-button" onClick={() => scrollTo("contact")}>
    Contact Us
  </button>
</nav>

      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">A Sacred Time of Devotion</span>
            <h1>
              Chaturmasya
              <span> Vratam</span>
            </h1>
            <p className="hero-subtitle">
              A journey of devotion, dharma, spiritual practice and selfless
              service.
            </p>
            <p className="hero-description">
              Join devotees and volunteers in sacred sevas, parayana, homa,
              bhajane and cultural programs during this auspicious observance.
            </p>

            <div className="hero-actions">
              <button className="primary-button" onClick={() => scrollTo("programs")}>
                Explore Sevas <span>→</span>
              </button>
              <button className="secondary-button" onClick={() => scrollTo("schedule")}>
                View Schedule
              </button>
            </div>

            <div className="hero-note">
              <span>🪔</span>
              <span>Let us come together in devotion and service.</span>
            </div>
          </div>

          <div className="hero-art" aria-label="Devotional illustration">
            <div className="mandala">✺</div>
            <div className="lamp-circle">
              <span>🪔</span>
            </div>
            <div className="hero-om">ॐ</div>
            <div className="art-caption">
              <span>श्रद्धा</span>
              <span>भक्ति</span>
              <span>सेवा</span>
            </div>
          </div>
        </section>

        <section className="intro section" id="about">
          <div className="section-heading">
            <span className="eyebrow">A Sacred Observance</span>
            <h2>Welcome to Chaturmasya Vratam</h2>
            <p>
              A dedicated platform to help devotees discover programs,
              participate in sevas, volunteer for activities and stay informed
              about the event.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card">
              <span className="feature-icon">🙏</span>
              <h3>Participate in Seva</h3>
              <p>Find program details and access approved pre-registration forms.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">🗓️</span>
              <h3>Stay Informed</h3>
              <p>Check daily schedules, cultural programs and announcements.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">🤝</span>
              <h3>Serve Together</h3>
              <p>Discover volunteer opportunities and ways to support the event.</p>
            </article>
          </div>
        </section>

        <section className="program-section section" id="programs">
          <div className="section-heading">
            <span className="eyebrow">Devotion in Action</span>
            <h2>Sevas & Programs</h2>
            <p>
              Explore the proposed programs. Final dates, instructions and
              registration availability will be published after organizer approval.
            </p>
          </div>

          <div className="program-grid">
            {programs.map((program) => (
              <article className="program-card" key={program.title}>
                <div className="program-top">
                  <span className="program-icon">{program.icon}</span>
                  <span className="program-tag">{program.category}</span>
                </div>
                <h3>{program.title}</h3>
                <p>{program.description}</p>
                <button
                  className="text-button"
                  onClick={() => scrollTo("contact")}
                >
                  Enquire about this program <span>→</span>
                </button>
              </article>
            ))}
          </div>

          <p className="coming-note">
            Additional programs, including Shraddha Vidhi and special events,
            will be added after confirmation by the organizing committee.
          </p>
        </section>

        <section className="schedule-section section" id="schedule">
          <div className="section-heading">
            <span className="eyebrow">Plan Your Visit</span>
            <h2>Daily Schedule</h2>
            <p>
              An illustrative schedule only. Official timings and venues are
              pending confirmation.
            </p>
          </div>

          <div className="schedule-list">
            {schedule.map((item, index) => (
              <article className="schedule-item" key={item.title}>
                <div className="schedule-number">
                  {String(index + 1).padStart(2, "0")}
                </div>
                <div className="schedule-time">{item.time}</div>
                <div className="schedule-details">
                  <h3>{item.title}</h3>
                  <p>{item.note}</p>
                </div>
                <span className="schedule-symbol">✦</span>
              </article>
            ))}
          </div>
        </section>

        <section className="volunteer-section section" id="volunteers">
          <div className="volunteer-content">
            <span className="eyebrow">Your Service Matters</span>
            <h2>Be Part of the Seva Team</h2>
            <p>
              Help coordinate event activities, assist devotees and support
              the organizing team. Volunteer registration will open once the
              requirements and assignments are approved.
            </p>
            <button className="light-button" onClick={() => scrollTo("contact")}>
              Volunteer Enquiries <span>→</span>
            </button>
          </div>
          <div className="volunteer-symbol">🤝</div>
        </section>

        <section className="contact-section section" id="contact">
          
          
<section className="donation-section section" id="donations">
  <div className="section-heading">
    <span className="eyebrow">Support the Sacred Observance</span>
    <h2>Dhana Seva</h2>
    <p>
      Devotees can support the Chaturmasya Vratam through approved
      contributions. Official donation details will be published after
      confirmation by the organizing committee.
    </p>
  </div>

  <div className="donation-card">
    <span className="donation-icon">🙏</span>
    <h3>Contribute to Chaturmasya Vratam</h3>
    <p>
      Please contact the authorized organizers for verified donation
      instructions and approved contribution categories.
    </p>
    <button
      className="primary-button"
      onClick={() => scrollTo("contact")}
    >
      Donation Enquiries →
    </button>
    <small>Online payments will be enabled after secure payment integration.</small>
  </div>
</section>

          <div className="section-heading">
            <span className="eyebrow">We Are Here to Help</span>
            <h2>Contact the Organizers</h2>
            <p>
              Official contact details, event venue and registration support
              information will be added after confirmation.
            </p>
          </div>
          <div className="contact-card">
            <span className="contact-icon">🪷</span>
            <h3>Chaturmasya Vratam Organizing Committee</h3>
            <p>Official venue and contact details to be announced.</p>
            <span className="draft-label">Website preview · Details pending approval</span>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <span>🪷</span>
          <strong>Chaturmasya Vratam</strong>
        </div>
        <p>Built with devotion and a spirit of service.</p>
        <small>Official event details will be published after approval.</small>
        <div className="footer-bottom">
          © {new Date().getFullYear()} Chaturmasya Vratam · Website preview
        </div>
      </footer>
    </div>
  );
}

export default App;
