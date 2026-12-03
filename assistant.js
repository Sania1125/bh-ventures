(() => {
  const launcher = document.querySelector("#bh-chat-launch");
  const panel = document.querySelector("#bh-chat");
  const log = document.querySelector("#bh-chat-log");
  const input = document.querySelector("#bh-chat-input");
  const contactLinks = [...document.querySelectorAll(".bh-contact-links a")];
  const link = (label, href) => ({ label, href });
  const read = (selector) => document.querySelector(selector).textContent.trim();
  const contact = contactLinks.map((anchor) => link(anchor.textContent.trim(), anchor.getAttribute("href")));
  const topics = [];
  const add = (keywords, answer, ...links) => topics.push({ keywords: keywords.split("|"), answer, links });

  add("contact|phone|call|telephone|number|email|gmail|reach|get in touch|rabta|whatsapp",
    "You can call or email B&H Ventures, or use the homepage to prepare a consultation brief.",
    ...contact, link("Consultation", "#contact"));
  add("services|what do you offer|what do you do|offerings|solutions|kya karte",
    "B&H Ventures offers " + [...document.querySelectorAll("#services summary")].map((item) => item.textContent).join(", ") + ".",
    link("Explore services", "#services"));
  add("who are you|about bh|about b h|bint e hasrat|company|studio|what is bh|what is b h",
    "B&H stands for Bint-e-Hasrat Ventures. " + read(".hero .lead"),
    link("Homepage", "#top"));
  add("industries|sectors|who do you serve|what businesses",
    "The website covers " + [...document.querySelectorAll("#industries h3")].map((item) => item.textContent).join(", ") + ".",
    link("Industries", "#industries"));
  add("how much|pricing|price|cost|fees|quote|rate|kitna|charges",
    read("#faq details:nth-child(2) p"), link("Pricing FAQ", "#faq"), link("Free consultation", "#contact"));
  add("consultation|book a call|first call|appointment with you|meeting|how do i start|talk to team",
    read("#faq details:first-child p") + " You can prepare a brief on the site or reach us directly.",
    link("Prepare a brief", "#contact"), ...contact);
  add("timeline|how long|deadline|delivery time|project duration|turnaround",
    "The timeline is discussed during the free consultation and depends on the agreed scope. Share your preferred launch date with the team.",
    link("Free consultation", "#contact"));
  add("existing website|redesign|already use|improve my website|upgrade|update my website",
    read("#faq details:nth-child(3) p"), link("Free consultation", "#contact"));
  add("website and automation|website with automation|combine services",
    read("#faq details:nth-child(4) p"), link("Services", "#services"));
  add("process|how do you work|how we work|steps|handover|launch|maintenance",
    [...document.querySelectorAll("#process li")].map((item) => item.querySelector("h3").textContent + " — " + item.querySelector("p").textContent).join(" "),
    link("How we work", "#process"));
  add("projects|portfolio|sample work|examples|past work|case study",
    "The site shows two illustrative concepts: a retail catalogue with checkout and a dispatch dashboard with delivery status and follow-ups.",
    link("Sample projects", "#work"), link("Dispatch case study", "#dispatch-study"));
  add("dispatch|rt 208|queue follow up|delivery demo|delayed route|follow up queued",
    "In the dispatch demo, choose Needs attention, find RT-208 and select Queue follow-up. The sample task takes two dashboard actions versus six actions in the defined manual reference workflow.",
    link("Try the demo", "#dispatch"), link("Read the comparison", "#dispatch-study"));
  add("project fit|starter scope|first project|recommend|what should i build",
    read("#project-fit .section-copy"), link("Try the project-fit tool", "#project-fit"));
  add("testimonials|reviews|client feedback|clients|real results",
    read("#testimonials .placeholder"), link("Client feedback", "#testimonials"));
  add("walkthrough|video|transcript|design|judges|competition",
    read("#judges .section-copy"), link("Design walkthrough", "#judges"));
  add("brief|form|submit|download|send enquiry",
    "Fill in the consultation form to prepare a downloadable project brief. You can email the brief to B&H Ventures.",
    link("Consultation form", "#contact"), ...contact);
  add("location|office|address|business hours|opening hours|where are you",
    "For office location and availability, please ask the B&H Ventures team directly.", ...contact);

  const serviceKeywords = [
    "website|websites|web design|web development|landing page|business site",
    "web app|web apps|software|dashboard|tracking tools",
    "automation|automate|workflow|spreadsheet|reminders",
    "e commerce|ecommerce|online shop|online store|checkout|selling online",
    "marketing|campaign|campaigns|digital marketing",
    "ai|ai assisted|chatbot|artificial intelligence",
    "branding|brand|event|qr code|event support",
  ];
  document.querySelectorAll("#services details").forEach((item, index) => {
    const title = item.querySelector("summary").textContent;
    add(title + "|" + (serviceKeywords[index] || ""), title + " — " + item.querySelector("p").textContent,
      link("Explore services", "#services"), link("Discuss a project", "#contact"));
  });
  document.querySelectorAll("#industries article").forEach((item) => {
    const title = item.querySelector("h3").textContent;
    const keywords = { Healthcare: "clinic|pharmacy|hospital", Education: "school|university",
      Restaurants: "restaurant|cafe|menu", Retail: "retail shop", Logistics: "delivery company",
      Manufacturing: "factory", "Real estate": "property|realty" };
    add(title + "|" + (keywords[title] || ""), title + " — " + item.querySelector("p").textContent,
      link("Explore industries", "#industries"), link("Discuss a project", "#contact"));
  });

  function normalize(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function answersFor(question) {
    const query = " " + normalize(question) + " ";
    const ranked = topics.map((topic) => {
      const matches = [...new Set(topic.keywords.map(normalize).filter((keyword) =>
        keyword && query.includes(" " + keyword + " ")))];
      const score = matches.reduce((best, keyword) => Math.max(best, keyword.split(" ").length), 0);
      return { topic, score };
    }).filter(({ score }) => score > 0).sort((left, right) => right.score - left.score);

    if (ranked.length) {
      const strongest = ranked[0].score;
      return ranked.filter(({ score }) => score === strongest).slice(0, 2).map(({ topic }) => topic);
    }
    if (/^(hi|hello|hey|salam|assalam o alaikum)$/.test(query.trim())) {
      return [{ answer: "Hello! How can I help you with B&H Ventures?", links: [] }];
    }
    return [{
      answer: "I couldn’t find an answer to that on the website. Try asking about a specific service or contact the team for more details.",
      links: contact,
    }];
  }

  function appendMessage(message, links = [], fromVisitor = false) {
    const bubble = document.createElement("p");
    bubble.className = fromVisitor ? "bh-chat-message bh-chat-user" : "bh-chat-message";
    bubble.textContent = message;
    if (links.length) {
      const actions = document.createElement("span");
      actions.style.display = "block";
      links.forEach(({ label, href }) => {
        const anchor = document.createElement("a");
        anchor.href = href;
        anchor.textContent = label;
        actions.append(anchor);
      });
      bubble.append(actions);
    }
    log.append(bubble);
  }

  function ask(question) {
    const value = question.trim();
    if (!value) return;
    appendMessage(value, [], true);
    answersFor(value).forEach(({ answer, links }) => appendMessage(answer, links));
    input.value = "";
    log.scrollTop = log.scrollHeight;
  }

  function setOpen(open, focusLauncher = true) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    if (!open && focusLauncher) launcher.focus();
  }

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  document.querySelector("#bh-chat-close").addEventListener("click", () => setOpen(false));
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
  log.addEventListener("click", (event) => {
    const target = event.target.closest('a[href^="#"]');
    if (!target) return;
    setOpen(false, false);
    const section = document.getElementById(target.hash.slice(1));
    if (section) {
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
  });
  document.querySelector("#bh-chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    ask(input.value);
  });
  panel.querySelectorAll(".bh-chat-prompts button").forEach((button) => {
    button.addEventListener("click", () => {
      ask(button.textContent);
      input.focus();
    });
  });
  launcher.hidden = false;
})();
