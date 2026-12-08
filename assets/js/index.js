// ! Variables -----------------------------
const apodUrl = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
const launchesUrl =
  "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
const planetsUrl = "https://solar-system-opendata-proxy.vercel.app/api/planets";

const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll(".app-section");

const apodDateInput = document.getElementById("apod-date-input");
const apodDateText = document.querySelector(
  "label[for='apod-date-input'] span",
);
const loadDateBtn = document.getElementById("load-date-btn");
const todayBtn = document.getElementById("today-apod-btn");
const apodLoader = document.getElementById("apod-loading");
const apodImage = document.getElementById("apod-image");
const apodContainer = document.getElementById("apod-image-container");

const featuredLaunch = document.getElementById("featured-launch");
const launchesGrid = document.getElementById("launches-grid");

const planetCards = document.querySelectorAll(".planet-card");
const comparisonBody = document.getElementById("planet-comparison-tbody");

let allLaunches = [];
let allPlanets = [];
const auInKm = 149597870;

// extra data about the planets (the api doesn't send them)
const planetsInfo = {
  mercury: {
    color: "#eab308",
    type: "Terrestrial",
    description:
      "Mercury is the smallest planet in the Solar System and the closest to the Sun. It has almost no atmosphere, so temperatures swing from extremely hot days to freezing nights.",
    facts: [
      "Smallest planet in the Solar System",
      "A day on Mercury lasts about 176 Earth days",
      "Has no moons and no rings",
      "Its surface is covered with craters like the Moon",
    ],
  },
  venus: {
    color: "#f97316",
    type: "Terrestrial",
    description:
      "Venus is the second planet from the Sun and is similar to Earth in size. Its thick atmosphere traps heat, which makes it the hottest planet in the Solar System.",
    facts: [
      "Hottest planet in the Solar System",
      "Spins backwards compared to most planets",
      "A day is longer than its year",
      "Its atmosphere is mostly carbon dioxide",
    ],
  },
  earth: {
    color: "#3b82f6",
    type: "Terrestrial",
    description:
      "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 71% of its surface is covered with water.",
    facts: [
      "Only known planet with liquid water",
      "Atmosphere contains 78% nitrogen",
      "Magnetic field protects from solar wind",
      "Formed 4.54 billion years ago",
    ],
  },
  mars: {
    color: "#ef4444",
    type: "Terrestrial",
    description:
      "Mars is the fourth planet from the Sun. It is a cold desert world with a thin atmosphere, and its red color comes from iron oxide on the surface.",
    facts: [
      "Has the tallest volcano: Olympus Mons",
      "Has two small moons: Phobos and Deimos",
      "A Martian day is about 24h 37m",
      "Had rivers and lakes in the past",
    ],
  },
  jupiter: {
    color: "#fb923c",
    type: "Gas Giant",
    description:
      "Jupiter is the biggest planet in the Solar System. It is a gas giant, and its Great Red Spot is a giant storm that has lasted for hundreds of years.",
    facts: [
      "Largest planet in the Solar System",
      "The Great Red Spot is bigger than Earth",
      "Has the shortest day of all planets",
      "Has dozens of moons",
    ],
  },
  saturn: {
    color: "#facc15",
    type: "Gas Giant",
    description:
      "Saturn is the sixth planet from the Sun and is famous for its rings made of ice and rock. It is the least dense planet in the Solar System.",
    facts: [
      "Has the biggest ring system",
      "Less dense than water",
      "Its moon Titan has a thick atmosphere",
      "Winds can reach 1,800 km/h",
    ],
  },
  uranus: {
    color: "#06b6d4",
    type: "Ice Giant",
    description:
      "Uranus is an ice giant that spins on its side. Methane in its atmosphere gives it a blue-green color, and it is one of the coldest planets.",
    facts: [
      "Rotates on its side (tilt ~98°)",
      "One of the coldest atmospheres",
      "Has faint rings",
      "First planet found using a telescope",
    ],
  },
  neptune: {
    color: "#2563eb",
    type: "Ice Giant",
    description:
      "Neptune is the farthest planet from the Sun. It is a cold, dark and very windy ice giant, and it was found using math before it was seen.",
    facts: [
      "Has the fastest winds in the Solar System",
      "Takes about 165 years to orbit the Sun",
      "Its moon Triton orbits backwards",
      "Predicted mathematically before discovery",
    ],
  },
};

// ! Events ------------------------------

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showSection(link.dataset.section);
  });
});

sidebarToggle.addEventListener("click", () => {
  sidebar.classList.toggle("sidebar-open");
});

window.addEventListener("load", () => {
  apodDateInput.max = new Date().toISOString().split("T")[0];
  getApod();
  getAllLaunches();
  getAllPlanets();
});

loadDateBtn.addEventListener("click", () => {
  if (apodDateInput.value) {
    getApod(apodDateInput.value);
  }
});

todayBtn.addEventListener("click", () => {
  getApod();
});

apodDateInput.addEventListener("change", () => {
  if (apodDateInput.value) {
    apodDateText.textContent = formatDate(apodDateInput.value, "short");
  }
});

planetCards.forEach((card) => {
  card.addEventListener("click", () => {
    displayPlanetDetails(card.dataset.planetId);
  });
});

// ! Functions ---------------------------

// Navigation
function showSection(name) {
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].dataset.section === name) {
      sections[i].classList.remove("hidden");
    } else {
      sections[i].classList.add("hidden");
    }
  }

  for (let i = 0; i < navLinks.length; i++) {
    if (navLinks[i].dataset.section === name) {
      navLinks[i].classList.add("bg-blue-500/10", "text-blue-400");
      navLinks[i].classList.remove("text-slate-300", "hover:bg-slate-800");
    } else {
      navLinks[i].classList.remove("bg-blue-500/10", "text-blue-400");
      navLinks[i].classList.add("text-slate-300", "hover:bg-slate-800");
    }
  }

  sidebar.classList.remove("sidebar-open"); // close it on mobile
}

function formatDate(date, type) {
  // "2024-03-14" > "March 14, 2024" or "Mar 14, 2024"
  return new Date(date).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: type === "short" ? "short" : "long",
    day: "numeric",
  });
}

// ------------ Today in Space (APOD) ------------
async function getApod(date) {
  try {
    toggleApodLoading(true); // active
    let url = `${apodUrl}?per_page=1`; // latest one
    if (date) {
      url = `${apodUrl}/${toApiDate(date)}`;
    }
    const response = await fetch(url);
    if (response.ok) {
      let data = await response.json();
      // latest > [ {} ] , by date > {}
      if (Array.isArray(data)) {
        data = data[0];
      }
      displayApod(data, date);
    } else {
      throw new Error(`Failed to Call API (status ${response.status})`);
    }
  } catch (error) {
    console.log(error);
    document.getElementById("apod-title").textContent =
      "Couldn't load the image";
    document.getElementById("apod-explanation").textContent =
      `${error.message}. Maybe there is no picture for this date, try another one.`;
  } finally {
    toggleApodLoading(false); // remove active
  }
}

function toApiDate(date) {
  // "2026-12-01" > "261201"
  return date.slice(2).replaceAll("-", "");
}

function cleanText(html) {
  // the api sends title and explanation as html so we need only the text
  if (!html) return "";
  if (typeof html === "object") {
    html = html.rendered || "";
  }
  const box = document.createElement("div");
  box.innerHTML = html;
  return box.textContent.trim();
}

function cleanExplanation(html) {
  let text = cleanText(html);
  text = text.replace(/^Explanation:\s*/i, ""); // remove the label
  const teaser = text.search(/Tomorrow's picture/i);
  if (teaser > 0) {
    text = text.slice(0, teaser).trim(); // remove tomorrow's picture part
  }
  return text;
}

function toggleApodLoading(isLoading) {
  if (isLoading) {
    apodLoader.classList.remove("hidden");
    apodImage.classList.add("hidden");
  } else {
    apodLoader.classList.add("hidden");
    apodImage.classList.remove("hidden");
  }
}

function displayApod(data, requestedDate) {
  // remove the old video if there is one
  const oldVideo = apodContainer.querySelector("iframe");
  if (oldVideo) {
    oldVideo.remove();
  }

  // the date: the one we asked for or the one that came with the data
  const date =
    requestedDate ||
    (data.date
      ? data.date.slice(0, 10)
      : new Date().toISOString().split("T")[0]);
  const title = cleanText(data.title);
  const imageUrl = data.hdurl || "";

  // sometimes the apod is a video not an image, the video link is inside basic_html
  let videoUrl = "";
  if (data.media_type === "video" || !imageUrl) {
    const temp = document.createElement("div");
    temp.innerHTML = data.basic_html || "";
    const iframe = temp.querySelector("iframe");
    if (iframe) {
      videoUrl = iframe.src;
    }
  }

  if (videoUrl) {
    apodImage.classList.add("hidden");
    const iframe = document.createElement("iframe");
    iframe.src = videoUrl;
    iframe.className = "w-full h-full";
    iframe.allowFullscreen = true;
    apodContainer.prepend(iframe);
  } else {
    apodImage.src = imageUrl;
    apodImage.alt = title;
  }

  const copyright = cleanText(data.copyright || data.credit).replace(
    /^(Image )?Credit:?\s*/i,
    "",
  );

  document.getElementById("apod-date").textContent =
    `Astronomy Picture of the Day - ${formatDate(date)}`;
  document.getElementById("apod-title").textContent = title;
  document.getElementById("apod-date-detail").innerHTML =
    `<i class="far fa-calendar mr-2"></i>${date}`;
  document.getElementById("apod-explanation").textContent = cleanExplanation(
    data.explanation,
  );
  document.getElementById("apod-copyright").textContent = copyright
    ? `© ${copyright}`
    : "Public Domain";
  document.getElementById("apod-date-info").textContent = date;
  document.getElementById("apod-media-type").textContent = videoUrl
    ? "Video"
    : "Image";

  apodDateInput.value = date;
  apodDateText.textContent = formatDate(date, "short");

  // View Full Resolution button
  apodContainer.querySelector("button").onclick = () => {
    window.open(imageUrl || data.url, "_blank");
  };
}

// ------------ Launches ------------
async function getAllLaunches() {
  try {
    launchesGrid.innerHTML = `<p class="text-slate-400">Loading launches...</p>`;
    const response = await fetch(launchesUrl);
    if (response.ok) {
      // { results: [] }
      const data = await response.json();
      allLaunches = data.results;
      displayLaunches();
    } else {
      throw new Error("Failed to Call API");
    }
  } catch (error) {
    console.log(error);
    launchesGrid.innerHTML = `<p class="text-slate-400">Couldn't load the launches, the api may be limiting requests so try again after a few minutes.</p>`;
  }
}

function displayLaunches() {
  document.getElementById("launches-count").textContent =
    `${allLaunches.length} Launches`;
  document.getElementById("launches-count-mobile").textContent =
    allLaunches.length;

  if (allLaunches.length === 0) return;

  displayFeaturedLaunch(allLaunches[0]);

  let box = ``;
  for (let i = 1; i < allLaunches.length; i++) {
    box += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
          ${
            getImage(allLaunches[i])
              ? `<img src="${getImage(allLaunches[i])}" alt="${allLaunches[i].name}" class="w-full h-full object-cover" />`
              : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
          }
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 text-white backdrop-blur-sm rounded-full text-xs font-semibold" style="background: rgba(${getStatusColor(allLaunches[i].status?.abbrev)}, 0.9);">
              ${allLaunches[i].status?.abbrev || "TBD"}
            </span>
          </div>
        </div>
        <div class="p-5">
          <div class="mb-3">
            <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${allLaunches[i].name}</h4>
            <p class="text-sm text-slate-400 flex items-center gap-2">
              <i class="fas fa-building text-xs"></i>
              ${allLaunches[i].launch_service_provider?.name || "Unknown"}
            </p>
          </div>
          <div class="space-y-2 mb-4">
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-calendar text-slate-500 w-4"></i>
              <span class="text-slate-300">${formatDate(allLaunches[i].net, "short")}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-clock text-slate-500 w-4"></i>
              <span class="text-slate-300">${getTime(allLaunches[i].net)}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-rocket text-slate-500 w-4"></i>
              <span class="text-slate-300">${allLaunches[i].rocket?.configuration?.name || "N/A"}</span>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
              <span class="text-slate-300 line-clamp-1">${getLocation(allLaunches[i])}</span>
            </div>
          </div>
          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button onclick="showLaunchDetails(${i})" class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
              Details
            </button>
          </div>
        </div>
      </div>
    `;
  }
  launchesGrid.innerHTML = box;
}

function displayFeaturedLaunch(launch) {
  const status = launch.status?.abbrev || "TBD";
  featuredLaunch.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 rounded-full text-sm font-semibold" style="background: rgba(${getStatusColor(status)}, 0.2); color: rgb(${getStatusColor(status)});">
                ${status}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${launch.name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${launch.launch_service_provider?.name || "Unknown"}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${launch.rocket?.configuration?.name || "N/A"}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${getDaysLeft(launch.net)}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i> Launch Date</p>
                <p class="font-semibold">${formatDate(launch.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i> Launch Time</p>
                <p class="font-semibold">${getTime(launch.net)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i> Location</p>
                <p class="font-semibold text-sm">${getLocation(launch)}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i> Country</p>
                <p class="font-semibold">${launch.pad?.country?.alpha_3_code || launch.pad?.location?.country_code || "N/A"}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${launch.mission?.description || "No description available yet."}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button onclick="showLaunchDetails(0)" class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i> View Full Details
            </button>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">
            ${
              getImage(launch)
                ? `<img src="${getImage(launch)}" alt="${launch.name}" class="w-full h-full object-cover absolute inset-0" />`
                : `<div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800"><i class="fas fa-rocket text-9xl text-slate-700/50"></i></div>`
            }
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function showLaunchDetails(index) {
  const launch = allLaunches[index];
  const modal = document.createElement("div");
  modal.style.cssText =
    "position:fixed;inset:0;z-index:100;background:rgba(2,6,23,.85);display:flex;align-items:center;justify-content:center;padding:16px;";
  modal.innerHTML = `
    <div style="background:#0f172a;border:1px solid #334155;border-radius:20px;max-width:600px;width:100%;max-height:90vh;overflow-y:auto;padding:24px;position:relative;">
      <button id="close-modal" style="position:absolute;top:12px;right:16px;color:white;font-size:20px;cursor:pointer;">✕</button>
      <h3 class="text-2xl font-bold mb-2" style="padding-right:30px;">${launch.name}</h3>
      <p class="text-slate-400 text-sm mb-4">${launch.launch_service_provider?.name || "Unknown"}</p>
      <div class="space-y-2 text-sm mb-4">
        <p><span class="text-slate-400">Status:</span> ${launch.status?.name || "N/A"}</p>
        <p><span class="text-slate-400">Date:</span> ${formatDate(launch.net)} - ${getTime(launch.net)}</p>
        <p><span class="text-slate-400">Rocket:</span> ${launch.rocket?.configuration?.name || "N/A"}</p>
        <p><span class="text-slate-400">Pad:</span> ${launch.pad?.name || "N/A"}</p>
        <p><span class="text-slate-400">Location:</span> ${getLocation(launch)}</p>
        <p><span class="text-slate-400">Mission:</span> ${launch.mission?.name || "N/A"}</p>
      </div>
      <p class="text-slate-300 leading-relaxed">${launch.mission?.description || "No description available yet."}</p>
    </div>
  `;

  // close it when clicking outside the box or on the X
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.id === "close-modal") {
      modal.remove();
    }
  });
  document.body.appendChild(modal);
}

// colors are inline styles because the compiled css has only the classes used in the html
function getStatusColor(status) {
  if (status === "Go" || status === "Success") {
    return "34, 197, 94"; // green
  } else if (status === "TBC") {
    return "234, 179, 8"; // yellow
  } else if (status === "Hold") {
    return "249, 115, 22"; // orange
  } else if (status === "Failure") {
    return "239, 68, 68"; // red
  } else {
    return "59, 130, 246"; // blue (TBD)
  }
}

function getTime(net) {
  const date = new Date(net);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes} UTC`;
}

function getDaysLeft(net) {
  const days = Math.ceil((new Date(net) - new Date()) / (1000 * 60 * 60 * 24));
  return days > 0 ? days : 0;
}

function getImage(launch) {
  // the image can be a string or an object depends on the api version
  if (!launch.image) return "";
  return typeof launch.image === "string"
    ? launch.image
    : launch.image.image_url;
}

function getLocation(launch) {
  return launch.pad?.location?.name || "Unknown location";
}

// ------------ Planets ------------
async function getAllPlanets() {
  try {
    const response = await fetch(planetsUrl);
    if (response.ok) {
      const data = await response.json();
      // the proxy may send an array or an object that has the array inside it
      allPlanets = Array.isArray(data)
        ? data
        : data.bodies || data.planets || data.data || [];
      displayPlanetCards();
      displayComparisonTable();
      displayPlanetDetails("earth");
    } else {
      throw new Error("Failed to Call API");
    }
  } catch (error) {
    console.log(error);
    document.getElementById("planet-detail-description").textContent =
      "Couldn't load the planets data, please try again later.";
  }
}

function findPlanet(id) {
  for (let i = 0; i < allPlanets.length; i++) {
    if (allPlanets[i].englishName.toLowerCase() === id) {
      return allPlanets[i];
    }
  }
}

function formatNumber(number, digits = 0) {
  return Number(number).toLocaleString("en-US", {
    maximumFractionDigits: digits,
  });
}

function inMillions(km) {
  return `${formatNumber(km / 1000000, 1)}M km`;
}

function displayPlanetCards() {
  for (let i = 0; i < planetCards.length; i++) {
    const planet = findPlanet(planetCards[i].dataset.planetId);
    if (planet) {
      // km > AU
      planetCards[i].querySelector("p").textContent =
        `${(planet.semimajorAxis / auInKm).toFixed(2)} AU`;
    }
  }
}

function displayPlanetDetails(id) {
  const planet = findPlanet(id);
  const info = planetsInfo[id];
  if (!planet) return;

  // highlight the selected card
  for (let i = 0; i < planetCards.length; i++) {
    planetCards[i].style.background =
      planetCards[i].dataset.planetId === id ? info.color + "22" : "";
  }

  document.getElementById("planet-detail-image").src =
    `./assets/images/${id}.png`;
  document.getElementById("planet-detail-name").textContent =
    planet.englishName;
  document.getElementById("planet-detail-description").textContent =
    info.description;

  document.getElementById("planet-distance").textContent = inMillions(
    planet.semimajorAxis,
  );
  document.getElementById("planet-radius").textContent =
    `${formatNumber(planet.meanRadius, 1)} km`;
  document.getElementById("planet-mass").textContent =
    `${planet.mass.massValue.toFixed(2)} × 10^${planet.mass.massExponent} kg`;
  document.getElementById("planet-density").textContent =
    `${planet.density} g/cm³`;
  document.getElementById("planet-orbital-period").textContent =
    `${formatNumber(planet.sideralOrbit, 2)} days`;
  document.getElementById("planet-rotation").textContent =
    `${formatNumber(planet.sideralRotation, 1)} hours`;
  document.getElementById("planet-moons").textContent = planet.moons
    ? planet.moons.length
    : 0;
  document.getElementById("planet-gravity").textContent =
    `${planet.gravity} m/s²`;

  document.getElementById("planet-discoverer").textContent =
    planet.discoveredBy || "Known since antiquity";
  document.getElementById("planet-discovery-date").textContent =
    planet.discoveryDate || "Ancient";
  document.getElementById("planet-body-type").textContent = planet.bodyType;
  document.getElementById("planet-volume").textContent = planet.vol
    ? `${planet.vol.volValue.toFixed(2)} × 10^${planet.vol.volExponent} km³`
    : "N/A";

  let box = ``;
  for (let i = 0; i < info.facts.length; i++) {
    box += `
      <li class="flex items-start">
        <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
        <span class="text-slate-300">${info.facts[i]}</span>
      </li>
    `;
  }
  document.getElementById("planet-facts").innerHTML = box;

  document.getElementById("planet-perihelion").textContent = inMillions(
    planet.perihelion,
  );
  document.getElementById("planet-aphelion").textContent = inMillions(
    planet.aphelion,
  );
  document.getElementById("planet-eccentricity").textContent =
    planet.eccentricity;
  document.getElementById("planet-inclination").textContent =
    `${planet.inclination}°`;
  document.getElementById("planet-axial-tilt").textContent =
    `${planet.axialTilt}°`;
  document.getElementById("planet-temp").textContent =
    `${formatNumber(planet.avgTemp - 273.15)}°C`; // kelvin > celsius
  document.getElementById("planet-escape").textContent =
    `${formatNumber(planet.escape / 1000, 1)} km/s`; // m/s > km/s
}

function displayComparisonTable() {
  const cellClass =
    "px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap";
  const badgeColors = {
    Terrestrial: "bg-orange-500/50 text-orange-200",
    "Gas Giant": "bg-purple-500/50 text-purple-200",
    "Ice Giant": "bg-blue-500/50 text-blue-200",
  };
  const ids = Object.keys(planetsInfo);

  let box = ``;
  for (let i = 0; i < ids.length; i++) {
    const planet = findPlanet(ids[i]);
    const info = planetsInfo[ids[i]];
    if (!planet) continue;

    // earth mass = 5.972 × 10^24 kg
    const earthMass =
      (planet.mass.massValue * Math.pow(10, planet.mass.massExponent)) /
      5.972e24;

    box += `
      <tr class="hover:bg-slate-800/30 transition-colors">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${info.color}"></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName}</span>
          </div>
        </td>
        <td class="${cellClass}">${(planet.semimajorAxis / auInKm).toFixed(2)}</td>
        <td class="${cellClass}">${formatNumber(planet.meanRadius * 2)}</td>
        <td class="${cellClass}">${formatNumber(earthMass, 3)}</td>
        <td class="${cellClass}">${formatNumber(planet.sideralOrbit, 1)} days</td>
        <td class="${cellClass}">${planet.moons ? planet.moons.length : 0}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs ${badgeColors[info.type]}">${info.type}</span>
        </td>
      </tr>
    `;
  }
  comparisonBody.innerHTML = box;
}

// first section shown when the page opens
showSection("today-in-space");
