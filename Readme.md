# TruScholarships

An accessible Next.js App Router, React and Tailwind CSS prototype for Pakistani university students. This vertical slice covers one complete task: enter monthly household income and CGPA, check eligibility, understand the result, and return to the dashboard.

## Run locally

Requires Node.js 20.9 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. No APIs, accounts, database, environment variables or Python environment are required. Inputs are kept only in React memory and cleared on Back to Dashboard or reload. Browser Back may retain details in this tab until reload.

If the Windows npm launcher reports a missing `npm-cli.js`, use the installed CLI directly (replace the trailing arguments for other commands):

```powershell
& 'C:\Program Files\nodejs\node.exe' 'C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js' run dev
```

## Behavior

- For the HEC example, both conditions must pass: income **≤ 50,000 PKR** and CGPA **≥ 2.5**.
- Income accepts zero and decimals, up to 1,000,000,000 PKR; CGPA accepts 0–4. These input bounds are prototype validation, not official scholarship rules.
- Blank or invalid fields disable submission. Invalid typing and pastes show `Please enter a valid number.` Scientific notation, negative numbers, commas and nonfinite values are rejected.
- A 1.5-second simulated check displays `Checking...`, followed by success or all applicable failure reasons.
- Each route focuses its h1 heading. Polite live regions announce loading and results.
- This is an educational simulation, not an official HEC assessment. “Back to Dashboard” returns to the scholarship list and clears the submitted details.

## Checks

```sh
npm run lint
npm run typecheck
npm run build
npm test
```

Browser tests use installed Microsoft Edge through Playwright. They cover thresholds, both failure reasons, invalid input, processing time, route transitions, missing-data recovery, keyboard focus, mobile overflow and axe accessibility checks. For a machine without Edge, install Chromium using `npx playwright install chromium` and remove `channel: "msedge"` from `playwright.config.ts`.

## UI screenshots

Captured from the local production build. You can replace these files with your own screenshots before submission:

![Scholarship dashboard](docs/screenshots/dashboard.png)
![Eligibility form](docs/screenshots/eligibility-form.png)
![Successful result](docs/screenshots/eligible-result.png)
![Ineligible result with reason](docs/screenshots/ineligible-result.png)
![Inline validation](docs/screenshots/validation-error.png)

## Project files

- `app/page.tsx`: scholarship dashboard (hub at `/`).
- `app/eligibility/page.tsx`: dedicated wizard with validation and simulated loading.
- `app/results/page.tsx`: validates received data and evaluates the scholarship criteria.
- `app/components/eligibility-provider.tsx`: shared React Context; no values in URLs or persistent storage.
- `app/components/page-heading.tsx`: page heading focus on route arrival.

Flow: `/` → `/eligibility` → `/results` → `/`. Direct results visits or refreshes show a recovery prompt if the context is empty.
- `lib/eligibility.ts`: numeric validation and scholarship criteria.
- `app/globals.css`: Tailwind entry point and global focus styling.
- `tests/eligibility.spec.ts`: browser and automated accessibility checks.
- [Part B documentation](docs/PART_B.md).
- [Verification record](docs/VERIFICATION.md).
- [Deployment guide](docs/DEPLOYMENT.md).

No code has been committed by the agent.


## Additional demonstration scholarships

The dashboard now offers three scholarships. These are hardcoded prototype rules, not verified real-world award requirements. Student Support and Academic Excellence are fictional examples.

| Scholarship | Maximum monthly household income | Minimum CGPA |
| --- | --- | --- |
| HEC Need-Based Scholarship | 50,000 PKR | 2.5 |
| Student Support Scholarship | 75,000 PKR | 2.75 |
| Academic Excellence Scholarship | 100,000 PKR | 3.5 |

Both inclusive criteria must pass. `lib/scholarships.ts` defines the catalog. Each card has a distinct accessible link name. Only the scholarship identifier is included in the wizard URL; income and CGPA remain in React Context. Invalid scholarship identifiers show a recovery screen. The results screen evaluates the selected scholarship and names it in the feedback.
