// script.js

// Redirect to respective login pages
function redirect(role) {
  switch (role) {
    case "admin":
      window.location.href = "admin-login.html";
      break;
    case "volunteer":
      window.location.href = "volunteer-login.html";
      break;
    case "user":
      window.location.href = "sos.html";
      break;
    default:
      console.error("Unknown role:", role);
  }
}

// === Tamil / English toggle ===
const langToggle = document.getElementById("lang-toggle");
const tamilTitle = document.getElementById("tamil-title");
const mainTitle = document.querySelector(".title");

let isTamil = true;

if (langToggle) {
  langToggle.addEventListener("click", () => {
    isTamil = !isTamil;

    if (isTamil) {
      mainTitle.textContent = "Disaster Relief Support Platform";
      tamilTitle.textContent = "பேரிடர் நிவாரண உதவி தளம்";
      langToggle.title = "தமிழ் / English";
      langToggle.querySelector("img").src = "https://upload.wikimedia.org/wikipedia/commons/8/87/Tamil-A.svg";
    } else {
      mainTitle.textContent = "பேரிடர் நிவாரண உதவி தளம்";
      tamilTitle.textContent = "Disaster Relief Support Platform";
      langToggle.title = "Switch Language";
      langToggle.querySelector("img").src = "https://upload.wikimedia.org/wikipedia/commons/a/a2/English_letter_E.svg";
    }
  });
}

// === Add fade-in animation for smoother UI ===
window.addEventListener("load", () => {
  document.body.classList.add("page-loaded");
});
