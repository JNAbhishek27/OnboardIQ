# OnboardIQ

OnboardIQ is a responsive SaaS signup experiment demo. It compares a three-field control form with a six-field variant using Flagsmith's JavaScript SDK and React integration.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- An existing Flagsmith environment with the experiment feature configured

## Setup

Install the dependencies and create a local environment file:

```bash
npm install
cp .env.example .env.local
```

Set your Flagsmith **client-side environment key** in `.env.local`:

```dotenv
VITE_FLAGSMITH_ENVIRONMENT_KEY=your_client_side_environment_key
```

Do not commit `.env.local`. The repository `.gitignore` excludes `.env` and `.env.*` files while allowing the blank `.env.example` template. Restart Vite after changing the environment file.

## Run the app

```bash
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173/`. Without `VITE_FLAGSMITH_ENVIRONMENT_KEY`, the app displays a configuration error instead of assigning a form variation.

## Production build

```bash
npm run build
npm run preview
```

## Flagsmith integration

### Configure Flagsmith for this app

Use the Flagsmith dashboard for the project and environment you want this app to use. These are dashboard setup instructions; the app does not create or change Flagsmith resources.

1. Confirm experimentation is available for the environment and that its event warehouse is connected. Check the current plan and any usage limits before sending traffic.
2. In **Feature Flags**, find and reuse `onboardiq_signup_form`. If it does not exist, create the multivariate feature with that exact name; do not create a second flag with a different key.
3. Configure the feature’s two variation values as `control` and `six_field`, with the allocation you intend to test (50% / 50% for this experiment). Keep these values in sync with the app.
4. In **Experimentation**, configure the experiment for this feature and add a conversion metric whose event name is exactly `signup_completed` (case-sensitive). Use the hypothesis: “A shorter signup form increases signup completion by reducing user friction.”
5. Review the experiment, rollout, metric, warehouse, and plan settings in the dashboard. Start or resume it there only when you are ready to collect real traffic.
6. Copy the **client-side environment key** for the matching environment into `.env.local` as `VITE_FLAGSMITH_ENVIRONMENT_KEY`. Never paste the key into this README or a source file.
7. Restart the dev server and open the app. It should load the Flagsmith assignment. If the key, feature, experiment enrollment, or variation value is unavailable, the app displays an error/empty state instead of choosing a form at random.

For current SDK behavior, see the official [Run an Experiment guide](https://docs.flagsmith.com/experimentation/run-an-experiment). Flagsmith experimentation is beta; consult its current plan and warehouse requirements before enabling an experiment.

### How the app uses Flagsmith

The app uses `@flagsmith/flagsmith` (12.4.0 or later) and its official React integration. It expects the existing feature key `onboardiq_signup_form` and these variation values:

- `control`: name, email, and password.
- `six_field`: name, email, password, company, job role, and team size.

In `src/main.jsx`, a UUID is generated for an anonymous visitor and persisted in local storage. `FlagsmithProvider` receives that identity and the environment key at initialization, before it fetches flags, with events enabled.

In `src/App.jsx`, `useExperiment('onboardiq_signup_form')` reads the assigned variation and records an exposure for enrolled visitors when the signup experience is rendered. Only the exact values `control` and `six_field` render a signup form. Loading, SDK errors, missing features, unenrolled visitors, and unsupported values show an explanatory state; there is no random or implicit fallback assignment.

After the form passes browser validation, the app calls `trackEvent('signup_completed', { identifier: visitorID })`. The explicit identifier is the same UUID supplied to the provider. The SDK's buffered events are flushed when the document becomes hidden, on `pagehide`, and when the React component unmounts.

## Results and experiment setup

Dashboard allocation, completion, and conversion metrics are marked unavailable because this app does not currently retrieve experiment analysis results from Flagsmith. It does not create a feature, change variation values or weights, or create or start an experiment. The existing feature and experiment must already be configured in Flagsmith, with a metric for the exact event name `signup_completed` and the required event/warehouse setup for the Flagsmith environment.

The form success state is a client-side demo state; there is no account-creation backend. A valid demo submission sends the conversion event to Flagsmith when configured. Avoid submitting test conversions in an environment where you do not want experiment events recorded.
