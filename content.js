/* =========================================================
   EDITA AQUI — todo o conteúdo do site vive neste ficheiro.

   - Para adicionar um projeto: copia um objeto em `projects`.
     O primeiro projeto com `terminal` aparece em destaque (cartão grande).
   - Para adicionar um write-up: põe um objeto em `writeups`.
     A secção "Write-ups" só aparece quando houver pelo menos um.
   - Para ativar o botão do CV: põe o PDF na raiz do repo e escreve
     o nome em contact.cv (ex.: "cv.pdf").
   - Links: só são aceites https://, mailto: ou caminhos relativos
     (o site ignora tudo o resto, ex.: javascript:).
   - O texto é sempre inserido como texto (nunca como HTML),
     por isso podes escrever < > & à vontade.
   ========================================================= */

"use strict";

const SITE = {
  name: "Vladyslav Serhiychyk",

  contact: {
    email:     "vladyslav.business.only@gmail.com",
    github:    "https://github.com/VuradoUA",
    linkedin:  "https://www.linkedin.com/in/vladyslav-serhiychyk-105598334/",
    tryhackme: "https://tryhackme.com/p/Vurado",
    cv:        "/cv/",   // página do CV (pasta cv/). Para o atualizar, troca o PDF e as imagens lá dentro
    location:  "Lisbon, Portugal",
  },

  // Caixa "recon.sh" no topo. [chave, valor, destaque opcional: "ok"]
  recon: [
    ["focus",     "offensive security, red team"],
    ["degree",    "BSc Computer Science & Eng."],
    ["school",    "NOVA FCT, Lisbon"],
    ["graduates", "2027"],
    ["speaks",    "Portuguese, Ukrainian, English"],
    ["training",  "TryHackMe Jr Penetration Tester"],
    ["status",    "open to internships & junior roles", "ok"],
  ],

  // Lista "Right now" na secção About.
  now: [
    "Finishing my BSc at NOVA FCT (expected 2027)",
    "Working through TryHackMe towards the PT1 certification",
    "Competing in CTFs with the NOVA FCT team",
    "Building security projects and publishing them on GitHub",
  ],

  // Projetos. Aparecem fechados (só o resumo) e abrem ao clicar.
  // Campos: name, status, extending, context, summary, points[], stack[], repo, demo, terminal[]
  //   status:    "completed" | "in progress" | "planned"
  //   extending: true  -> mostra também a flag "adding extensions" (só conta se status = "completed")
  //   terminal:  linhas [tipo, texto] com tipo = "cmd" | "info" | "warn" | "ok" | "dim"
  projects: [
    {
      name: "quantumtrace",
      status: "completed",
      extending: true,
      context: "JunctionX Lisbon hackathon",
      summary: "A post-quantum readiness scanner. It finds the cryptography a quantum computer will break and tells you what to migrate first.",
      points: [
        "Detects quantum-vulnerable crypto in network captures, source code, certificates, cloud key exports and server configs, without probing any system.",
        "Scores risk from 0 to 100, flags harvest-now-decrypt-later exposure and builds a prioritised migration roadmap.",
        "Exports a CycloneDX 1.6 Cryptographic Bill of Materials mapped to NIST FIPS 203, 204 and 205.",
      ],
      stack: ["Python", "tree-sitter", "tshark", "Streamlit", "Docker"],
      repo: "https://github.com/VuradoUA/quantumtrace",
      demo: "",
      terminal: [
        ["cmd",  "quantumtrace scan ./starter-kit"],
        ["info", "parsing pcaps, source code and cloud exports"],
        ["warn", "quantum risk score: 75/100"],
        ["dim",  "    network 96.5   code 47.5   cloud 81.9"],
        ["ok",   "7 of 97 TLS sessions already use a PQ key exchange"],
        ["ok",   "wrote cbom.json  report.json  findings.json"],
      ],
    },
    {
      name: "MiniMail",
      status: "completed",
      context: "Computer Networks course at NOVA FCT, graded 19.75/20",
      summary: "A mail server and client in C that talk a small SMTP-like protocol over TCP, with binary attachments and relay to other servers.",
      points: [
        "Serves up to 32 clients at once in a single process with select(), keeping one session state per connection.",
        "Supports HELO, MAIL FROM, RCPT TO and DATA to send, USER, LIST and FETCH to read a mailbox, and ATTACH for binary files up to 16 MB.",
        "Mail for another server goes to a queue and a separate relay thread delivers it, retrying every 5 seconds, so the main loop never waits on another machine.",
      ],
      stack: ["C", "TCP sockets", "select()", "pthreads"],
      repo: "https://github.com/VuradoUA/Computer-Networking/tree/main/proj2",
      demo: "",
      terminal: [
        ["cmd", "./mailclient 10.0.5.12 2525"],
        ["dim", "S: 220 10.0.5.12 MiniMail ready"],
        ["dim", "mail> send   (alice -> bob@10.0.5.20)"],
        ["dim", "S: 250 OK, will relay"],
        ["dim", "S: 250 Message accepted"],
        ["ok",  "relay thread delivers it to 10.0.5.20:2525"],
      ],
    },
    {
      name: "udp-file-mirrors",
      status: "completed",
      context: "Computer Networks course at NOVA FCT, graded 19.5/20",
      summary: "A file transfer system over UDP: the client finds which mirrors have a file through multicast and downloads it reliably, switching mirror if one goes down.",
      points: [
        "Discovery over IPv4 multicast: the client asks the group WHOHAS and the mirrors that have the file answer IHAVE.",
        "Reliable transfer on top of UDP with a Go-Back-N sliding window (8 requests, 1 KB blocks, 500 ms timeout).",
        "If the mirror in use stops answering, the client moves to the next one and resumes from the last confirmed block.",
        "Binary protocol serialized field by field in network byte order, with every incoming packet validated before use.",
      ],
      stack: ["C", "UDP sockets", "Multicast", "Go-Back-N"],
      repo: "https://github.com/VuradoUA/Computer-Networking/tree/main/proj1",
      demo: "",
      terminal: [
        ["cmd",  "./client report.pdf"],
        ["info", "WHOHAS report.pdf -> 239.255.10.10:30001"],
        ["ok",   "IHAVE from 10.0.0.2:5000 and 10.0.0.3:5001"],
        ["info", "Go-Back-N, window of 8 blocks of 1 KB"],
        ["warn", "10.0.0.2 stopped answering, switching mirror"],
        ["ok",   "resumed on 10.0.0.3 from the last confirmed block"],
      ],
    },
    {
      name: "simple-port-scanner",
      status: "in progress",
      context: "Personal project",
      summary: "A TCP port scanner written from scratch in C with POSIX sockets, to learn how tools like nmap work underneath.",
      points: [
        "Resolves the target hostname with getaddrinfo and validates the port given on the command line.",
        "Built with strict compiler flags (-Wall -Wextra -Wpedantic) and a debug target that runs AddressSanitizer and UBSan.",
        "Work in progress: the scanning engine is the next step.",
      ],
      stack: ["C11", "POSIX sockets", "Make", "ASan/UBSan"],
      repo: "https://github.com/VuradoUA/simple-port-scanner",
      demo: "",
      terminal: [
        ["cmd", "make"],
        ["cmd", "./portscan localhost 22"],
        ["dim", "Scanning 127.0.0.1 port 22"],
        ["cmd", "./portscan localhost 99999"],
        ["dim", "Invalid port: 99999"],
      ],
    },
  ],

  // Experiência e atividades (mais recente primeiro). now: true = ainda ativo.
  experience: [
    {
      period: "2026 – now", now: true,
      role: "Vice-President and Partnerships Coordinator",
      org: "NOVA FCT Computer Science Society",
      desc: "Co-lead the society's decisions and events, designed its internal structure and workflow, and coordinate partnerships with companies.",
    },
    {
      period: "2026 – now", now: true,
      role: "Projects Member, Robotics",
      org: "IN-NOVA, NOVA FCT Junior Consulting",
      desc: "Contribute to client and internal projects involving electronics and microcontroller programming.",
    },
    {
      period: "2025 – now", now: true,
      role: "CTF Team Member",
      org: "NOVA FCT",
      desc: "Compete in Capture The Flag competitions, mentored by a faculty member specialised in cybersecurity.",
    },
    {
      period: "2025 – 2026",
      role: "Student Ambassador",
      org: "NTT DATA",
      desc: "Act as the link between NTT DATA and NOVA FCT students, promoting the company's initiatives and career opportunities on campus.",
    },
  ],

  // Educação e formação. status: texto pequeno ao lado do título (opcional).
  education: [
    {
      period: "2023 – 2027", now: true,
      role: "BSc Computer Science and Engineering",
      org: "NOVA School of Science and Technology (NOVA FCT)",
      desc: "Transferred from Electrical and Computer Engineering after three semesters to focus on software and security.",
      status: "expected 2027",
    },
    {
      period: "ongoing", now: true,
      role: "Jr Penetration Tester path",
      org: "TryHackMe Premium, hands-on offensive security training",
      desc: "Completed the Cyber Security 101 path (December 2026). Now working through the Jr Penetration Tester path.",
      link: "https://tryhackme.com/p/Vurado",
      status: "in progress",
      action: { label: "View certificates", href: "/certs/" },
    },
    {
      period: "next",
      role: "PT1 or an equivalent certification",
      org: "Practical penetration testing certification",
      desc: "The goal once the Jr Penetration Tester path is done.",
      status: "planned",
    },
  ],

  // Certificados, mostrados em /certs/ (o mais recente primeiro).
  // Para adicionar um: põe o PDF e as imagens na pasta certs/ e copia um objeto.
  // As imagens fazem-se a partir do PDF (largura 1600 px e 800 px).
  certs: [
    {
      name: "Cyber Security 101",
      issuer: "TryHackMe",
      date: "7 December 2026",
      id: "THM-LOPUCPMAP3",
      desc: "Learning path, 14 modules and 56 hands-on labs (45 hours).",
      image: "/certs/thm-cyber-security-101.png",
      imageSmall: "/certs/thm-cyber-security-101-sm.png",
      pdf: "/certs/thm-cyber-security-101.pdf",
      verify: "https://tryhackme.com/certificate/THM-LOPUCPMAP3",
    },
  ],

  // Competências como portas: "open" = domino, "filtered" = estou a aprender.
  // Mantém só o que consegues defender numa entrevista.
  ports: [
    { port: "22/tcp",   state: "open",     service: "linux",       version: "Linux, Bash scripting" },
    { port: "53/udp",   state: "open",     service: "networking",  version: "TCP/IP, DNS, HTTP" },
    { port: "80/tcp",   state: "filtered", service: "web-exploit", version: "OWASP Top 10, Burp Suite" },
    { port: "88/tcp",   state: "filtered", service: "ad-attacks",  version: "Active Directory" },
    { port: "445/tcp",  state: "filtered", service: "privesc",     version: "Linux and Windows privilege escalation" },
    { port: "8080/tcp", state: "open",     service: "dev",         version: "Java, C, Python, OCaml, Assembly, SQL" },
    { port: "9418/tcp", state: "open",     service: "tooling",     version: "Git, Docker, Wireshark/tshark" },
  ],

  code: ["Java", "C", "Python", "OCaml", "Assembly", "SQL", "JavaScript", "HTML/CSS"],

  spoken: [
    ["Portuguese", "fluent"],
    ["Ukrainian",  "fluent"],
    ["English",    "advanced"],
  ],

  // Write-ups (TryHackMe, CTFs). Formato: { name, desc, url, date, tags: [] }
  writeups: [
  ],
};
