/**
 * Create an external link element that always opens safely in a new tab.
 * @param {string} href
 * @param {string} text
 * @param {string} className
 * @returns {HTMLAnchorElement}
 */
function createExternalLink(href, text, className) {
  const link = document.createElement("a");
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = className;
  link.textContent = text;
  return link;
}

/**
 * Render social links in Hero and Footer.
 * @param {Array<{name: string, url: string}>} socials
 */
function renderSocials(socials) {
  const heroSocials = document.getElementById("hero-socials");
  const footerSocials = document.getElementById("footer-socials");

  if (heroSocials) {
    heroSocials.replaceChildren(
      ...socials.map((item) => createExternalLink(item.url, item.name, "social-link")),
    );
  }

  if (footerSocials) {
    footerSocials.replaceChildren(
      ...socials.map((item) => createExternalLink(item.url, item.name, "")),
    );
  }
}

/**
 * Render About section fields.
 * @param {object} profile
 * @param {"id" | "en"} lang
 */
function renderAbout(profile, lang) {
  const bioEl = document.getElementById("about-bio");
  const eduEl = document.getElementById("about-education");
  const locEl = document.getElementById("about-location");

  if (bioEl) bioEl.textContent = profile.about.bio[lang];
  if (eduEl) eduEl.textContent = profile.about.education[lang];
  if (locEl) locEl.textContent = profile.about.location[lang];
}

/**
 * Render grouped technical skills (Frontend, Backend, Tools & Database).
 * @param {object} skills
 * @param {object} categoryLabels
 */
function renderSkills(skills, categoryLabels) {
  const container = document.getElementById("skills-grid");
  if (!container) return;

  const cards = Object.entries(skills).map(([key, items]) => {
    const card = document.createElement("article");
    card.className = "skill-card";

    const title = document.createElement("h3");
    title.className = "skill-card-title";
    title.textContent = categoryLabels[key] || key;

    const list = document.createElement("ul");
    list.className = "skill-tags";

    items.forEach((skill) => {
      const li = document.createElement("li");
      li.className = "skill-tag";
      li.textContent = skill;
      list.appendChild(li);
    });

    card.append(title, list);
    return card;
  });

  container.replaceChildren(...cards);
}

/**
 * Render project showcase cards.
 * @param {Array<object>} projects
 * @param {object} projectLabels
 * @param {"id" | "en"} lang
 */
function renderProjects(projects, projectLabels, lang) {
  const container = document.getElementById("projects-grid");
  if (!container) return;

  const cards = projects.map((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    const thumb = document.createElement("div");
    thumb.className = "project-thumb";
    const img = document.createElement("img");
    img.src = project.image;
    img.alt = project.title[lang];
    img.loading = "lazy";
    img.width = 640;
    img.height = 360;
    thumb.appendChild(img);

    const body = document.createElement("div");
    body.className = "project-body";

    const title = document.createElement("h3");
    title.className = "project-title";
    title.textContent = project.title[lang];

    const desc = document.createElement("p");
    desc.className = "project-desc";
    desc.textContent = project.description[lang];

    const techList = document.createElement("ul");
    techList.className = "project-tech";
    project.tech.forEach((tech) => {
      const li = document.createElement("li");
      li.className = "tech-pill";
      li.textContent = tech;
      techList.appendChild(li);
    });

    const links = document.createElement("div");
    links.className = "project-links";
    links.append(
      createExternalLink(
        project.liveUrl,
        `${projectLabels.liveDemo} ↗`,
        "project-link",
      ),
      createExternalLink(
        project.githubUrl,
        `${projectLabels.sourceCode} ↗`,
        "project-link",
      ),
    );

    body.append(title, desc, techList, links);
    card.append(thumb, body);
    return card;
  });

  container.replaceChildren(...cards);
}

/**
 * Render experience and education timeline.
 * @param {Array<object>} timeline
 * @param {"id" | "en"} lang
 */
function renderTimeline(timeline, lang) {
  const container = document.getElementById("timeline-list");
  if (!container) return;

  const items = timeline.map((entry) => {
    const li = document.createElement("li");
    li.className = "timeline-item";

    const header = document.createElement("div");
    header.className = "timeline-header";

    const period = document.createElement("span");
    period.className = "timeline-period";
    period.textContent = lang === "en" ? entry.periodEn : entry.period;

    const type = document.createElement("span");
    type.className = "timeline-type";
    type.textContent = entry.type[lang];

    header.append(period, type);

    const role = document.createElement("h3");
    role.className = "timeline-role";
    role.textContent = entry.role[lang];

    const org = document.createElement("p");
    org.className = "timeline-org";
    org.textContent = entry.organization[lang];

    const desc = document.createElement("p");
    desc.className = "timeline-desc";
    desc.textContent = entry.description[lang];

    li.append(header, role, org, desc);
    return li;
  });

  container.replaceChildren(...items);
}

/**
 * Render all portfolio data sections for the active language.
 * @param {object} data
 * @param {object} dict
 * @param {"id" | "en"} lang
 */
export function renderPortfolio(data, dict, lang) {
  renderSocials(data.profile.socials);
  renderAbout(data.profile, lang);
  renderSkills(data.skills, dict.skills.categories);
  renderProjects(data.projects, dict.projects, lang);
  renderTimeline(data.timeline, lang);
}
