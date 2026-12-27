# Marketplace security review project

This repository is a self-contained, loopback-only application security course project. It includes a small marketplace demo, safe demonstrations of SQL injection, reflected XSS, and broken access control, mitigations, and an assessment report.

## Run it

Requires Node.js 18 or newer. No packages or network access are needed.

```powershell
npm start
```

Open `http://127.0.0.1:3000`. Secure routes are enabled by default. For the isolated demonstrations, stop the server and start it with:

```powershell
$env:ENABLE_VULNERABLE_LABS = '1'
npm start
```

Then open `http://127.0.0.1:3000/lab`. The SQL injection example only displays the unsafe query string; it does not execute SQL. The XSS page encodes input before rendering it. The access control lab explains a broken client-side pattern while the application’s admin route enforces a server-side role check. The demo binds to `127.0.0.1` unless `HOST` is explicitly changed.

## Project tasks mapped to deliverables

| Course task | Project deliverable |
| --- | --- |
| Create the TryHackMe account and set up Lesson_03 | Environment/setup guidance is in the report. Account creation and the hosted machine require the learner’s own account and are not represented as completed here. |
| Reconnaissance | Local routes, response headers, and discovery files are provided; see the report’s repeatable local recon steps. |
| Exploit and test vulnerabilities | Opt-in, non-destructive demonstrations show unsafe SQL construction, XSS output handling, and an authorization failure pattern. |
| Access control testing | `/admin` enforces authorization and returns 403 to the default guest; the lab page explains the missing-check failure mode. |
| Document, assess impact, recommend remediation | `report.md` contains findings, impact, fixes, and a final review checklist. |
| Output screenshots | `Application_Security_Project_Screenshots.pptx` contains Chromium screenshots rendered from the local route handlers, with an explanation for each task. These are local demo captures, not screenshots of a hosted TryHackMe machine. |

The individual PNG captures are in [`screenshots/`](screenshots/). The deck build source is [`build_deck.ps1`](build_deck.ps1).

## Scope and safety

Only assess this local demo or systems for which you have explicit written authorization. The project does not scan or exploit the internet, and it contains no credentials, target address, or claims about an external TryHackMe machine. The course statement’s references to TryHackMe and its lesson numbers are assignment directions; they are not additional user instructions to access a third-party system.
