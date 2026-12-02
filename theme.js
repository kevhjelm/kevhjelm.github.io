(function () {
  "use strict";

  var STORAGE_KEY = "theme";
  var media = window.matchMedia("(prefers-color-scheme: light)");

  var sunIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-sun"><title>Switch to dark theme</title><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

  var moonIcon =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-moon"><title>Switch to light theme</title><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      /* ignore, e.g. private browsing */
    }
  }

  function preferredTheme() {
    return media.matches ? "light" : "dark";
  }

  function currentTheme() {
    return getStoredTheme() || preferredTheme();
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var button = document.querySelector(".theme-toggle");
    if (button) {
      button.innerHTML = theme === "light" ? moonIcon : sunIcon;
    }
  }

  function toggleTheme() {
    var next = currentTheme() === "light" ? "dark" : "light";
    setStoredTheme(next);
    applyTheme(next);
  }

  function createToggleButton() {
    var container = document.querySelector(".app-header-social");
    if (!container || container.querySelector(".theme-toggle")) {
      return;
    }
    var button = document.createElement("button");
    button.type = "button";
    button.className = "theme-toggle";
    button.setAttribute("aria-label", "Toggle light and dark theme");
    button.innerHTML = currentTheme() === "light" ? moonIcon : sunIcon;
    button.addEventListener("click", toggleTheme);
    container.insertBefore(button, container.firstChild);
  }

  function showLastUpdated() {
    var header = document.querySelector(".app-header");
    if (!header || header.querySelector(".app-header-updated")) {
      return;
    }
    fetch("last-updated.json")
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data || !data.lastUpdated) {
          return;
        }
        var date = new Date(data.lastUpdated);
        if (isNaN(date.getTime())) {
          return;
        }
        var el = document.createElement("p");
        el.className = "app-header-updated";
        el.setAttribute("data-date", data.lastUpdated);
        var langSwitch = header.querySelector(".lang-switch");
        header.insertBefore(el, langSwitch || null);
        renderLastUpdated();
      })
      .catch(function () {
        /* no metadata available, e.g. local preview */
      });
  }

  /* ---------------------------------------------------------------
     Language switch (NO / EN)
     Translates the shared parts of the site: header, menu, home page,
     breadcrumbs and footer. Post bodies stay in English.
     The choice is shared with /ugc/ through the "lang" key.
     --------------------------------------------------------------- */
  var LANG_KEY = "lang";

  // [English, Norwegian]. Matching ignores extra whitespace and curly apostrophes.
  var PHRASES = [
    ["Home", "Hjem"],
    ["Menu", "Meny"],
    ["Partly written by AI, controlled by human.", "Delvis skrevet av KI, kontrollert av et menneske."],
    ["On this page you will find my professional work,academic work, lab writeup within security.", "På denne siden finner du mitt profesjonelle og akademiske arbeid, og lab-gjennomganger innen sikkerhet."],

    // Topics and post titles
    ["Security Testing", "Sikkerhetstesting"],
    ["Security Engineering", "Sikkerhetsteknikk"],
    ["Cloud Security", "Skysikkerhet"],
    ["Artificial Intelligence", "Kunstig intelligens"],
    ["Application Security", "Applikasjonssikkerhet"],
    ["Security Architecture", "Sikkerhetsarkitektur"],
    ["Digital Forensics", "Digital etterforskning"],
    ["Pentest Labs", "Pentest-lab"],
    ["Secure Software Development", "Sikker programvareutvikling"],
    ["Implementing CI/CD", "Implementering av CI/CD"],
    ["Implementing CI/CD with GitHub Actions", "Implementering av CI/CD med GitHub Actions"],
    ["AWS Security", "AWS-sikkerhet"],
    ["AWS Security Basics", "Grunnleggende AWS-sikkerhet"],
    ["Azure Security", "Azure-sikkerhet"],
    ["Azure Security Basics", "Grunnleggende Azure-sikkerhet"],
    ["OWASP Top 10 for LLM Applications", "OWASP Top 10 for LLM-applikasjoner"],
    ["Configuring a Palo Alto NGFW for Home Use", "Konfigurere en Palo Alto NGFW for hjemmebruk"],
    ["Cracking Hashes with Hashcat", "Knekke hasher med Hashcat"],
    ["File Analysis", "Filanalyse"],
    ["Firewalls", "Brannmurer"],
    ["Git and Claude Code", "Git og Claude Code"],
    ["Machine Learning Basics", "Grunnleggende maskinlæring"],
    ["What is Machine Learning?", "Hva er maskinlæring?"],
    ["What is AI?", "Hva er KI?"],
    ["What is MCP?", "Hva er MCP?"],
    ["What is OSINT?", "Hva er OSINT?"],
    ["What is digital forensic?", "Hva er digital etterforskning?"],
    ["What is security testing?", "Hva er sikkerhetstesting?"],
    ["Order of votility", "Flyktighetsrekkefølge"],
    ["Securing the pipe", "Sikring av pipelinen"],
    ["Agentic Security: How to Secure AI Agents", "Agentisk sikkerhet: Slik sikrer du KI-agenter"],
    ["Agentic Security", "Agentisk sikkerhet"],
    ["RAG Security: Risks in Retrieval-Augmented Generation", "RAG-sikkerhet: Risikoer ved Retrieval-Augmented Generation"],
    ["RAG Security", "RAG-sikkerhet"],
    ["Data Poisoning: How Attackers Corrupt AI", "Dataforgiftning: Slik korrumperer angripere KI"],
    ["Data Poisoning", "Dataforgiftning"],

    // Home page
    ["My name is Kevin and I'm a Senior Security Engineer with over 8 years of experience in cybersecurity, network security, and IT infrastructure, with a strong background in offensive security, security architecture, and automation. Throughout my career, I've worked across multiple areas of information security, including penetration testing, vulnerability assessments, Red Team engagements, network security, and cloud environments. My experience spans both offensive and defensive security, giving me a broad understanding of how to identify, assess, and mitigate security risks. I have hands-on experience with technologies such as Palo Alto Networks, Fortinet, SentinelOne, Splunk, AWS, and Microsoft Azure, as well as developing Python-based integrations and automation solutions to improve security operations. I hold two master's degrees in Information Security and Network & System Administration, along with industry certifications including CISM, eCPPT, eWPT, and eMAPT. I'm passionate about emerging technologies, security automation, and continuously expanding my technical expertise.", "Jeg heter Kevin og er senior sikkerhetsingeniør med over 8 års erfaring innen cybersikkerhet, nettverkssikkerhet og IT-infrastruktur, med sterk bakgrunn fra offensiv sikkerhet, sikkerhetsarkitektur og automatisering. Gjennom karrieren har jeg jobbet innen flere områder av informasjonssikkerhet, blant annet penetrasjonstesting, sårbarhetsvurderinger, Red Team-oppdrag, nettverkssikkerhet og skymiljøer. Erfaringen min spenner over både offensiv og defensiv sikkerhet, noe som gir meg en bred forståelse av hvordan sikkerhetsrisiko identifiseres, vurderes og reduseres. Jeg har praktisk erfaring med teknologier som Palo Alto Networks, Fortinet, SentinelOne, Splunk, AWS og Microsoft Azure, og utvikler Python-baserte integrasjoner og automatiseringsløsninger for å forbedre sikkerhetsdriften. Jeg har to mastergrader, i informasjonssikkerhet og i nettverks- og systemadministrasjon, samt bransjesertifiseringer som CISM, eCPPT, eWPT og eMAPT. Jeg brenner for ny teknologi, sikkerhetsautomatisering og for å stadig utvide den tekniske kompetansen min."],
    ["Job Experience", "Arbeidserfaring"],
    ["Education", "Utdanning"],
    ["Courses & Certifications", "Kurs og sertifiseringer"],
    ["Skills", "Ferdigheter"],
    ["Technology & Tools", "Teknologi og verktøy"],
    ["Standards & Frameworks", "Standarder og rammeverk"],
    ["Publications", "Publikasjoner"],
    ["Languages", "Språk"],
    ["Senior Security Engineer | Netsecurity (Aug 2025 - Present)", "Senior sikkerhetsingeniør | Netsecurity (aug. 2025 - nå)"],
    ["Implement and configure several EDR/XDR solutions, including Palo Alto Cortex XSIAM and SentinelOne, covering log parsing, correlation rules, and automation playbooks.", "Implementerer og konfigurerer flere EDR/XDR-løsninger, blant annet Palo Alto Cortex XSIAM og SentinelOne, inkludert loggparsing, korrelasjonsregler og automatiseringsplaybooks."],
    ["Design, implement, and operate Palo Alto Networks firewalls, including policy management, segmentation, and VPN.", "Designer, implementerer og drifter Palo Alto Networks-brannmurer, inkludert policyhåndtering, segmentering og VPN."],
    ["Offensive Security Engineer | Knowit Cybersecurity & Law (KCL) (Mar 2022 - Jul 2025)", "Offensiv sikkerhetsingeniør | Knowit Cybersecurity & Law (KCL) (mars 2022 - juli 2025)"],
    ["Performed extensive penetration tests across technology stacks, including web applications, mobile apps (Android/iOS), APIs, internal systems, and cloud environments (Azure, AWS).", "Utførte omfattende penetrasjonstester på tvers av teknologistakker, inkludert webapplikasjoner, mobilapper (Android/iOS), API-er, interne systemer og skymiljøer (Azure, AWS)."],
    ["Responsible for the entire testing cycle: reconnaissance, vulnerability analysis, exploitation, reporting, and follow-up with development teams.", "Ansvarlig for hele testsyklusen: rekognosering, sårbarhetsanalyse, utnyttelse, rapportering og oppfølging av utviklingsteam."],
    ["Analysis and evaluation of architecture, authentication mechanisms, access control, configurations, and encryption implementations.", "Analyse og vurdering av arkitektur, autentiseringsmekanismer, tilgangskontroll, konfigurasjoner og krypteringsimplementasjoner."],
    ["Led multiple offensive security projects, including Red Team engagements and physical security testing in collaboration with clients.", "Ledet flere offensive sikkerhetsprosjekter, blant annet Red Team-oppdrag og fysisk sikkerhetstesting i samarbeid med kunder."],
    ["Project management: responsible for estimates, milestones, delivery, and coordination with cross-functional teams and client leadership.", "Prosjektledelse: ansvarlig for estimater, milepæler, leveranse og koordinering med tverrfaglige team og kundens ledelse."],
    ["Close collaboration with lawyers and security advisors to ensure compliance with GDPR, NSM Basic Principles, and ISO 27001.", "Tett samarbeid med advokater og sikkerhetsrådgivere for å sikre etterlevelse av GDPR, NSMs grunnprinsipper for IKT-sikkerhet og ISO 27001."],
    ["Developed internal tools and scripts to automate report generation and test data creation.", "Utviklet interne verktøy og skript for å automatisere rapportgenerering og oppretting av testdata."],
    ["Conducted courses and workshops for both technical and non-technical audiences, including training on OWASP Top 10, phishing simulations, and secure development.", "Holdt kurs og workshops for både tekniske og ikke-tekniske målgrupper, blant annet opplæring i OWASP Top 10, phishing-simuleringer og sikker utvikling."],
    ["Published technical blog posts internally and externally, and actively contributed to knowledge sharing within Knowit.", "Publiserte tekniske blogginnlegg internt og eksternt, og bidro aktivt til kunnskapsdeling i Knowit."],
    ["Contributed to the development of internal pentest frameworks and methodology based on PTES and MITRE ATT&CK.", "Bidro til utviklingen av interne pentest-rammeverk og metodikk basert på PTES og MITRE ATT&CK."],
    ["Network & Security Consultant | Netnordic (Oct 2018 - Mar 2022)", "Nettverks- og sikkerhetskonsulent | Netnordic (okt. 2018 - mars 2022)"],
    ["Implemented and operated advanced network and security solutions for public and private sector clients, with firewalls and security gateways from Palo Alto, Fortinet, and Juniper.", "Implementerte og driftet avanserte nettverks- og sikkerhetsløsninger for kunder i offentlig og privat sektor, med brannmurer og sikkerhetsgatewayer fra Palo Alto, Fortinet og Juniper."],
    ["Optimized VPN solutions for remote access and site-to-site connections, and implemented segmentation and security zones in data centers.", "Optimaliserte VPN-løsninger for fjerntilgang og site-to-site-forbindelser, og implementerte segmentering og sikkerhetssoner i datasentre."],
    ["Wrote and maintained firewall policies according to best practices and customer requirements, including rule review and documentation.", "Skrev og vedlikeholdt brannmurpolicyer i tråd med beste praksis og kundekrav, inkludert regelgjennomgang og dokumentasjon."],
    ["Built and maintained monitoring infrastructure based on OP5, LibreNMS, Splunk, and Grafana, integrated with alerting systems like Opsgenie and email/SMS.", "Bygde og vedlikeholdt overvåkingsinfrastruktur basert på OP5, LibreNMS, Splunk og Grafana, integrert med varslingssystemer som Opsgenie og e-post/SMS."],
    ["Participated in planning and implementation of data center migrations and setup of high-availability (HA) solutions.", "Deltok i planlegging og gjennomføring av datasentermigreringer og oppsett av høytilgjengelighetsløsninger (HA)."],
    ["Carried out change management and configuration via Panorama and FortiManager, including template design and mass configuration.", "Utførte endringshåndtering og konfigurasjon via Panorama og FortiManager, inkludert maldesign og massekonfigurasjon."],
    ["Configured and monitored Cortex XSOAR and XDR for automation and incident handling.", "Konfigurerte og overvåket Cortex XSOAR og XDR for automatisering og hendelseshåndtering."],
    ["Worked closely with customer IT operations and security teams to ensure stable and secure networks, and supported security audits and change processes.", "Jobbet tett med kundenes IT-drift og sikkerhetsteam for å sikre stabile og sikre nettverk, og støttet sikkerhetsrevisjoner og endringsprosesser."],
    ["Participated in Change Advisory Board (CAB) meetings in accordance with the ITIL framework.", "Deltok i Change Advisory Board-møter (CAB) i henhold til ITIL-rammeverket."],
    ["Documented solutions and processes and delivered internal training and knowledge transfer.", "Dokumenterte løsninger og prosesser, og holdt intern opplæring og kunnskapsoverføring."],
    ["Weekend/On-call Substitute | Infocare (Aug 2016 - Dec 2018)", "Helge- og vaktvikar | Infocare (aug. 2016 - des. 2018)"],
    ["Responsible for operations, maintenance, and remote support of POS (Point of Sale) systems for clients such as Reitan (Narvesen, Shell, Rema 1000), focusing on availability, stability, and quick issue resolution.", "Ansvarlig for drift, vedlikehold og fjernsupport av kassasystemer (POS) for kunder som Reitan (Narvesen, Shell, Rema 1000), med fokus på tilgjengelighet, stabilitet og rask feilretting."],
    ["Performed troubleshooting, reinstallation of registers and payment systems, and configuration of terminals and network equipment following standardized procedures.", "Utførte feilsøking, reinstallasjon av kasser og betalingssystemer, og konfigurasjon av terminaler og nettverksutstyr etter standardiserte prosedyrer."],
    ["Monitored and handled support inquiries via JIRA for public transport infrastructure like Oslo Sporveier and Vy, including diagnostics and prioritization of issues in collaboration with the client's operations environment.", "Overvåket og håndterte supporthenvendelser i JIRA for kollektivinfrastruktur som Oslo Sporveier og Vy, inkludert diagnostikk og prioritering av saker i samarbeid med kundens driftsmiljø."],
    ["Escalated incidents to on-site field support when necessary, and documented all cases for compliance and learning.", "Eskalerte hendelser til feltsupport ved behov, og dokumenterte alle saker for etterlevelse og læring."],
    ["Contributed to improved routines by providing feedback on recurring errors and deficiencies in equipment and documentation.", "Bidro til bedre rutiner ved å gi tilbakemelding på gjentakende feil og mangler i utstyr og dokumentasjon."],
    ["Gained experience with customer interaction in fast-paced environments, and built a solid foundation in ITIL-based processes and incident response.", "Fikk erfaring med kundekontakt i miljøer med høyt tempo, og bygde et solid fundament i ITIL-baserte prosesser og hendelseshåndtering."],
    ["Service Desk | Schibsted (Jul 2018 - Aug 2018)", "Service desk | Schibsted (juli 2018 - aug. 2018)"],
    ["Prepared, installed, and configured IT equipment for new and existing employees, including PCs, docking stations, monitors, and mobile devices.", "Klargjorde, installerte og konfigurerte IT-utstyr for nye og eksisterende ansatte, inkludert PC-er, dokkingstasjoner, skjermer og mobile enheter."],
    ["Provided technical support on-site and via service desk for employees in the Schibsted group.", "Ga teknisk support på stedet og via service desk til ansatte i Schibsted-konsernet."],
    ["Troubleshot issues related to network connectivity, VPN, Wi-Fi, printing, VoIP phones, and conference room equipment.", "Feilsøkte problemer med nettverkstilkobling, VPN, Wi-Fi, utskrift, IP-telefoner og møteromsutstyr."],
    ["Maintained and repaired printers and multifunction machines in collaboration with vendors.", "Vedlikeholdt og reparerte skrivere og multifunksjonsmaskiner i samarbeid med leverandører."],
    ["Assisted with workstation setup during onboarding and decommissioning during offboarding.", "Bisto med oppsett av arbeidsstasjoner ved onboarding og utfasing ved offboarding."],
    ["Documented solutions and routines in internal knowledge bases.", "Dokumenterte løsninger og rutiner i interne kunnskapsbaser."],
    ["Gained a good understanding of internal IT operations in a large corporation with multiple offices and hundreds of users.", "Fikk god forståelse av intern IT-drift i et stort konsern med flere kontorer og hundrevis av brukere."],
    ["Norwegian University of Science and Technology (NTNU) - Master in Information Security, Digital Forensics (2020-2024)", "Norges teknisk-naturvitenskapelige universitet (NTNU) - Master i informasjonssikkerhet, digital etterforskning (2020-2024)"],
    ["University of Oslo (UiO) - Master in Network and System Administration (2016-2018)", "Universitetet i Oslo (UiO) - Master i nettverks- og systemadministrasjon (2016-2018)"],
    ["Østfold University College (HiØ) - Bachelor in Computer Engineering (2011-2014)", "Høgskolen i Østfold (HiØ) - Bachelor i datateknikk (2011-2014)"],
    ["CSI Linux Certified Investigator (CSIL-CI) – CSI Linux (04/2024, valid until 04/2029)", "CSI Linux Certified Investigator (CSIL-CI) – CSI Linux (04/2024, gyldig til 04/2029)"],
    ["Cybersecurity Exam Development Volunteer – ISC2 (10/2023)", "Frivillig i utvikling av cybersikkerhetseksamen – ISC2 (10/2023)"],
    ["EDR · Palo Alto Firewall · Palo Alto XSIAM · SentinelOne · Linux · MobSF · Tenable Nessus · PortSwigger Burp Suite · Postman · ScoutSuite · Microsoft Azure · AWS · VM · Gophish · Git · FTK Imager · Nmap · Penetration Testing · Firewalls · Hashcat · DevOps · CI/CD · OSINT · Forensics · Image Forensics · ICS/OT · Malware Analysis · Python · Wireshark · SIEM · Threat Modeling", "EDR · Palo Alto-brannmur · Palo Alto XSIAM · SentinelOne · Linux · MobSF · Tenable Nessus · PortSwigger Burp Suite · Postman · ScoutSuite · Microsoft Azure · AWS · VM · Gophish · Git · FTK Imager · Nmap · Penetrasjonstesting · Brannmurer · Hashcat · DevOps · CI/CD · OSINT · Digital etterforskning · Bildeanalyse · ICS/OT · Skadevareanalyse · Python · Wireshark · SIEM · Trusselmodellering"],
    ["Broad experience in implementation and auditing according to ISO 27001 and NSM Basic Principles for ICT Security (2022), including risk management, access control, and incident handling.", "Bred erfaring med implementering og revisjon etter ISO 27001 og NSMs grunnprinsipper for IKT-sikkerhet (2022), inkludert risikostyring, tilgangskontroll og hendelseshåndtering."],
    ["Familiar with IEC 62443 for securing industrial control systems (ICS/OT), including system classification, security zones, and security levels.", "Kjent med IEC 62443 for sikring av industrielle kontrollsystemer (ICS/OT), inkludert systemklassifisering, sikkerhetssoner og sikkerhetsnivåer."],
    ["Knowledge of ISO 27037 for handling digital evidence, with particular focus on due process, chain of custody, and data integrity in digital forensics.", "Kunnskap om ISO 27037 for håndtering av digitale bevis, med særlig fokus på korrekt prosess, beviskjede (chain of custody) og dataintegritet i digital etterforskning."],
    ["Active use of MITRE ATT&CK for threat modeling, log analysis, and development of detection strategies (SOC/SIEM/EDR).", "Aktiv bruk av MITRE ATT&CK til trusselmodellering, logganalyse og utvikling av deteksjonsstrategier (SOC/SIEM/EDR)."],
    ["Uses the OWASP Testing Guide and OWASP Top 10 in systematic web and API penetration tests.", "Bruker OWASP Testing Guide og OWASP Top 10 i systematiske penetrasjonstester av web og API-er."],
    ["Familiar with CVSS (Common Vulnerability Scoring System) for assessing and prioritizing vulnerabilities in security reports.", "Kjent med CVSS (Common Vulnerability Scoring System) for vurdering og prioritering av sårbarheter i sikkerhetsrapporter."],
    ["Conducts offensive security testing based on the Penetration Testing Execution Standard (PTES), including preparation, threat modeling, vulnerability analysis, and exploitation.", "Gjennomfører offensiv sikkerhetstesting basert på Penetration Testing Execution Standard (PTES), inkludert forberedelser, trusselmodellering, sårbarhetsanalyse og utnyttelse."],
    ["Practical experience with tools such as Metasploit, Burp Suite Pro, and scripting in Python, Bash, and PowerShell for automation and testing.", "Praktisk erfaring med verktøy som Metasploit og Burp Suite Pro, og skripting i Python, Bash og PowerShell for automatisering og testing."],
    ["Norwegian: Native", "Norsk: Morsmål"],
    ["English: Full professional proficiency", "Engelsk: Flytende på profesjonelt nivå"]
  ];

  var UI_TEXT = {
    en: { updated: "Last updated: ", theme: "Toggle light and dark theme", group: "Language" },
    nb: { updated: "Sist oppdatert: ", theme: "Bytt mellom lyst og mørkt tema", group: "Språk" }
  };

  var MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_NB = ["jan.", "feb.", "mars", "apr.", "mai", "juni", "juli", "aug.", "sep.", "okt.", "nov.", "des."];

  var FLAG_NO =
    '<svg class="flag" viewBox="0 0 22 16" preserveAspectRatio="none" aria-hidden="true"><rect width="22" height="16" fill="#BA0C2F"/><path d="M0 8h22M8 0v16" stroke="#fff" stroke-width="4"/><path d="M0 8h22M8 0v16" stroke="#00205B" stroke-width="2"/></svg>';
  var FLAG_UK =
    '<svg class="flag" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true"><clipPath id="uk-s"><path d="M0 0v30h60V0z"/></clipPath><clipPath id="uk-t"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><g clip-path="url(#uk-s)"><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#uk-t)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></g></svg>';

  function normalize(s) {
    return s.replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  }

  var toNb = {};
  var toEn = {};
  PHRASES.forEach(function (p) {
    toNb[normalize(p[0])] = p[1];
    toEn[normalize(p[1])] = p[0];
  });

  function getLang() {
    try {
      var stored = localStorage.getItem(LANG_KEY);
      if (stored === "nb" || stored === "en") {
        return stored;
      }
    } catch (e) {
      /* ignore */
    }
    return "en";
  }

  function setStoredLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {
      /* ignore */
    }
  }

  // "Dec 15, 2024 -" <-> "15. des. 2024 -" and "10 min read" <-> "10 min lesetid"
  function translatePattern(text, lang) {
    if (lang === "nb") {
      return text
        .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})/g, function (m, mon, d, y) {
          return d + ". " + MONTHS_NB[MONTHS_EN.indexOf(mon)] + " " + y;
        })
        .replace(/(\d+) min read/g, "$1 min lesetid");
    }
    return text
      .replace(/(\d{1,2})\. (jan\.|feb\.|mars|apr\.|mai|juni|juli|aug\.|sep\.|okt\.|nov\.|des\.) (\d{4})/g, function (m, d, mon, y) {
        return MONTHS_EN[MONTHS_NB.indexOf(mon)] + " " + d + ", " + y;
      })
      .replace(/(\d+) min lesetid/g, "$1 min read");
  }

  function translateNode(node, lang) {
    var raw = node.nodeValue;
    var key = normalize(raw);
    if (!key) {
      return;
    }
    var map = lang === "nb" ? toNb : toEn;
    var next = map[key];
    if (next === undefined) {
      next = translatePattern(key, lang);
      if (next === key) {
        return;
      }
    }
    var lead = raw.match(/^\s*/)[0];
    var trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + next + trail;
  }

  function translateRoots() {
    // On the home page and the menu, translate the whole main area.
    var selectors = [".app-header", ".breadcrumb", ".app-footer-note"];
    if (document.querySelector(".homepage-header")) {
      selectors.push(".app-container");
    }
    var roots = [];
    selectors.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
        roots.push(el);
      });
    });
    return roots;
  }

  function applyLang(lang) {
    translateRoots().forEach(function (root) {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentNode;
          while (p && p !== root) {
            var tag = p.nodeName.toLowerCase();
            if (tag === "svg" || tag === "script" || tag === "style" || tag === "code" || tag === "pre" ||
                (p.classList && p.classList.contains("lang-switch"))) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentNode;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) {
        nodes.push(walker.currentNode);
      }
      nodes.forEach(function (n) {
        translateNode(n, lang);
      });
    });

    var themeButton = document.querySelector(".theme-toggle");
    if (themeButton) {
      themeButton.setAttribute("aria-label", UI_TEXT[lang].theme);
    }
    var group = document.querySelector(".lang-switch");
    if (group) {
      group.setAttribute("aria-label", UI_TEXT[lang].group);
      Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
      });
    }
    renderLastUpdated();
  }

  function renderLastUpdated() {
    var el = document.querySelector(".app-header-updated");
    if (!el) {
      return;
    }
    var date = new Date(el.getAttribute("data-date"));
    if (isNaN(date.getTime())) {
      return;
    }
    var lang = getLang();
    el.textContent =
      UI_TEXT[lang].updated +
      date.toLocaleDateString(lang === "nb" ? "nb-NO" : "en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function createLangSwitch() {
    var header = document.querySelector(".app-header");
    if (!header || header.querySelector(".lang-switch")) {
      return;
    }
    var group = document.createElement("div");
    group.className = "lang-switch";
    group.setAttribute("role", "group");
    group.innerHTML =
      '<button type="button" data-lang="nb" lang="nb" title="Norsk">' + FLAG_NO + "NO</button>" +
      '<button type="button" data-lang="en" lang="en" title="English">' + FLAG_UK + "EN</button>";
    Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) {
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-lang");
        setStoredLang(lang);
        applyLang(lang);
      });
    });
    header.appendChild(group);
  }

  media.addEventListener("change", function () {
    if (!getStoredTheme()) {
      applyTheme(preferredTheme());
    }
  });

  createToggleButton();
  createLangSwitch();
  applyLang(getLang());
  showLastUpdated();
})();
