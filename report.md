# Application security review report

**Project:** Securing the Digital Marketplace: Strengthening Security for Vulnerable Websites  
**Assessment target:** Local Marketplace Security Review demo in this repository  
**Assessment type:** Demonstration and secure-design review  
**Status:** Reproducible local project; hosted TryHackMe tasks require the learner’s own authorized account and machine.

## Executive summary

The project demonstrates three high-risk web application failure classes: SQL injection caused by unsafe query construction, cross-site scripting caused by unsafe output handling, and broken access control caused by missing server-side authorization. The local application’s normal routes apply the corresponding protections: data-only search behavior, HTML output encoding, and a server-side role check for the admin route. These are controlled demonstrations; no external service was scanned and no real customer data was accessed.

## Scope and method

### In scope

- `http://127.0.0.1:3000` and the routes implemented in `server.js`.
- Secure behavior available with the default configuration.
- The opt-in `/lab` explanations when `ENABLE_VULNERABLE_LABS=1`.

### Out of scope

- Any public website, network host, TryHackMe machine, account, or service outside this local process.
- Production data, credentials, destructive testing, persistence, or denial-of-service tests.
- Claims that a hosted lab was accessed or that screenshots were collected.

### Repeatable local review

1. Start the server with `npm start` and record the version and date in the evidence log.
2. Visit `/`, `/health`, `/robots.txt`, and `/sitemap.xml`; note routes, status codes, and response headers.
3. Try ordinary search text at `/search?q=lamp` and HTML-like text at `/feedback?name=...`; confirm values are returned as text and the page remains intact.
4. Request `/admin` with no role header and confirm the server returns `403`. In a local request tool, compare with `X-Demo-Role: admin` and confirm the permitted demo response.
5. Restart with `ENABLE_VULNERABLE_LABS=1`. Visit `/lab/sqli`, `/lab/xss`, and `/lab/access`; record the safe explanatory output. The SQL string is displayed only and is not executed.
6. Stop the server and restore the default configuration. Confirm the lab routes are unavailable by default.

These steps are a review procedure for the included project, not a record of executed network scans. The accompanying presentation includes Chromium screenshots rendered from the exact local route-handler output, including the guest 403 response. They document the local demo only; they are not screenshots from an HTTP browser session or the hosted TryHackMe machine.

## Findings

### F-01 — SQL injection risk in dynamically constructed queries

**Severity:** High (design risk; exploitable impact depends on the connected database and privileges)  
**Status:** Demonstrated safely; secure route uses no SQL database.

**Observation:** `/lab/sqli` displays how concatenating an input value into a SQL statement changes query structure. The example is not executed. The normal `/search` route uses an in-memory list and treats the query as a search term.

**Impact:** In an application that executes concatenated SQL, an attacker may alter query logic, read or change records, or bypass authentication. The exact impact depends on database permissions and query context.

**Recommendation:** Use parameterized queries for every user-controlled value; avoid string-built SQL. Restrict database account permissions, return generic errors, and add regression coverage for query handling.

### F-02 — Cross-site scripting risk from unencoded output

**Severity:** High (potentially; depends on affected page and session context)  
**Status:** Mitigated in normal route; demonstration is non-executing.

**Observation:** `/feedback` HTML-encodes the submitted name before placing it in page text. `/lab/xss` explains the unsafe raw insertion pattern but encodes its displayed example too, so the project does not execute supplied scripts.

**Impact:** If an application inserts untrusted content as executable markup, a visitor’s browser may run attacker-controlled script in the site’s origin. This can expose data or perform actions as the visitor.

**Recommendation:** Encode output for its exact HTML, attribute, URL, or JavaScript context. Prefer safe templating APIs, avoid unsafe DOM insertion, validate input as a secondary control, and deploy a restrictive Content Security Policy.

### F-03 — Broken access control risk

**Severity:** High (potentially; depends on protected data and actions)  
**Status:** Server-side check present in normal route.

**Observation:** `/admin` checks a role on the server and responds with `403` when the demo role is not `admin`. `/lab/access` describes why relying on a client-side-only check is unsafe. The role header is a demonstration mechanism, not production authentication.

**Impact:** Missing authorization checks can expose administrative functions, other users’ records, or restricted actions. A production system must not trust a role supplied by a client.

**Recommendation:** Derive identity and roles from a verified server-side session or trusted identity provider. Enforce authorization for every request and object, deny by default, and test both permitted and forbidden role/object combinations.

## Reconnaissance notes

The project provides a health endpoint, a small route surface, `robots.txt`, and an XML sitemap for local discovery. HTTP responses include `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, a restrictive Content Security Policy, and `Cache-Control: no-store`. These headers reduce some browser-side risks but do not replace input handling or authorization.

No Nmap or Burp Suite scan was run: the target is a single local Node process, and this package does not claim network scan output. If completing the course’s hosted-machine activity, use the assigned lab target only, follow its current scope, and append the actual tool/version, commands, target, timestamps, and findings here.

## Remediation and final review

The sample code includes HTML encoding for reflected values, a restrictive Content Security Policy, data-only search behavior, and a server-side authorization check. A production implementation should additionally use parameterized database access, authenticated server-side sessions, object-level authorization, secure cookie settings, logging and alerting, dependency updates, and review by the application owner.

Before calling the system ready, repeat the authorized checks after fixes, confirm denied access stays denied, inspect logs for errors or sensitive output, and review every input/output context. This local demo has no real database, login system, or customer records, so it cannot prove production resilience.

## Evidence log (complete during your run)

| Evidence | Capture to attach | Result/date |
| --- | --- | --- |
| E-01 | Browser home page and local URL | Add actual result |
| E-02 | Route/header observations for `/health` and `/` | Add actual result |
| E-03 | Encoded feedback output for a harmless HTML-like string | Add actual result |
| E-04 | `/admin` guest response showing 403 | Add actual result |
| E-05 | Lab demonstration pages with labs explicitly enabled | Add actual result |
| E-06 | Final secure configuration with lab routes disabled | Add actual result |

The presentation's screenshots show the project's actual local route output rendered from saved HTML snapshots. No external target, hosted lab result, or network scan output is presented as completed evidence. Add your own authorized hosted-lab screenshots and observations if the course requires them.
