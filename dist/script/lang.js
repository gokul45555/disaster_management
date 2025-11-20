// lang.js — shared across all pages

// Default language
let currentLang = localStorage.getItem("lang") || "en";

// Text translations
const translations = {
  en: {
    title: "Disaster Relief Support Platform",
    subtitle: "Helping people during emergencies",
    sos: "Send SOS Alert",
    name: "Name",
    phone: "Phone Number",
    disaster: "Disaster Type",
    location: "Location",
    description: "Description",
    upload: "Upload Photo/Video",
    submit: "Submit Alert",
    admin: "Admin",
    volunteer: "Volunteer",
    user: "User",
    tamil: "தமிழ்",
    english: "English"
  },
  ta: {
    title: "பேரிடர் நிவாரண உதவி தளம்",
    subtitle: "அவசர காலங்களில் மக்களுக்கு உதவும் தளம்",
    sos: "எஸ்ஓஎஸ் எச்சரிக்கை அனுப்பு",
    name: "பெயர்",
    phone: "தொலைபேசி எண்",
    disaster: "பேரிடர் வகை",
    location: "இடம்",
    description: "விளக்கம்",
    upload: "புகைப்படம்/வீடியோ பதிவேற்றம்",
    submit: "எச்சரிக்கை அனுப்பு",
    admin: "நிர்வாகி",
    volunteer: "தன்னார்வலர்",
    user: "பயனர்",
    tamil: "தமிழ்",
    english: "ஆங்கிலம்"
  }
};

// Function to update text
function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("lang", lang);

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang][key]) {
      el.textContent = translations[lang][key];
    }
  });

  // Update button/icon
  const toggleBtn = document.getElementById("lang-toggle");
  if (toggleBtn) {
    toggleBtn.textContent = lang === "en" ? "தமிழ்" : "EN";
  }
}

// Initialize
if (typeof window !== 'undefined') {
  document.addEventListener("DOMContentLoaded", () => {
    setLanguage(currentLang);

    const toggleBtn = document.getElementById("lang-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        setLanguage(currentLang === "en" ? "ta" : "en");
      });
    }
  });
}

export { setLanguage };
