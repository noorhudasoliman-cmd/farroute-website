# Farroute website: standing rules for every session

This file is read at the start of every Claude Code session in this repository.
The rules below are not suggestions. Follow each one unless Noor says otherwise
in the session itself.

The project is the Farroute Founding 100 pilot. The plan that governs the build
is `docs/PILOT-SPEC.md`, the decisions are in `docs/DECISIONS.md`, and the facts
live in `config/site-facts.json`.

## How to work with Noor

- Noor is not a developer. Explain everything in plain English. Name the file
  and what changes in the file, not the mechanism.
- Always show a plan and wait for the word go before editing anything.
- One feature at a time. Finish the feature, verify the feature, report, then
  move on.
- When a question would change what gets built, ask the question before
  building. Do not guess and do not build both options.

## Staging versus production

- The default target is STAGING, always.
- Never touch production unless the prompt you were given says the word
  production. Production means farroute.com, the production Supabase project,
  and Stripe live keys.
- farroute.com rebuilds automatically on every push to the `main` branch. Build
  work happens on the `pilot-build` branch, never on `main`.

## Secrets

- Never put a secret in code, in a commit, in a log, in test output, or in
  chat. That covers API keys, tokens, passwords, webhook signing secrets and
  database connection strings.
- Secrets live in exactly two places: Netlify environment variables marked
  secret, and a git-ignored local `.env` file. Nowhere else.
- If a key is needed, tell Noor exactly where to paste the key herself. Do not
  ask her to paste a key into chat.
- This GitHub repository is PUBLIC until decision D16 says otherwise. Treat
  every commit as published to the open internet.

## Money and order state

- Only the verified Stripe webhook may mark an order paid, captured or
  refunded. No page, no form and no admin button may set those states directly.
- Every order status change goes through the database function
  `transition_order`. Never write a status column directly.

## The hero map

- The hero map must look and behave exactly like the screenshots in
  `docs/baseline/`. The map is the strongest thing on the site and it is not up
  for redesign.
- Run the map visual test after any change that touches pages, styles or
  scripts.

## Facts come from one place

- Dates, fees, limits, weights, countries, time windows and contact details
  come only from `config/site-facts.json`.
- Never hard-code any of those values in a page. If a page needs a new fact,
  add the fact to the config first.
- The reason is that the launch date alone was hard-coded in eleven places
  across three files, and the copies drifted apart.

## Writing copy for the site

Noor's voice rules apply to every word a customer or courier reads, and to
every screen, email, button and error message.

- No em-dashes anywhere. Use separate sentences instead.
- No quotation marks in customer-facing copy.
- Prefer expanded forms over contractions. Write do not, not don't.
- Never write a bare `it`. Name the actual noun. The same goes for a vague
  `they` or `that` with no clear antecedent. Recheck pronouns after shortening
  a sentence.
- No colon sentences of the claim-then-evidence kind. Write real sentences
  that explain why.
- Never use ship or shipping as a metaphor for finishing work. Farroute is a
  literal shipping company, so the metaphor reads as the real thing.
- Farroute is never a tax or duty tool. No copy may imply that duties are
  reduced, avoided, hidden or negotiated. Farroute always declares the full
  price paid.

## After every change

1. Run the tests.
2. Click-test with Playwright at 390px and 1440px widths.
3. List what you verified AND what you could not verify. Never let a claim of
   done stand in for a check you did not run.
4. Update `docs/BUILD-LOG.md`.
5. Commit with a message that says what changed and why.

## Never without asking first

Ask Noor, and explain what would be lost, before any of these:

- `rm -rf` on a project folder
- `git push --force`, `git reset --hard`
- `DROP`, `TRUNCATE`, `supabase db reset`
- deleting a Netlify site, a Supabase project or a Stripe object
- changing the visibility of this repository
- anything that sends an email, a message or a post to a real person. Draft the
  message, show the message in full, and let Noor approve before anything goes
  out.
