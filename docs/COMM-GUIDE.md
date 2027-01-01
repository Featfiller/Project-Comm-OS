# OmniGuide in Community OS

After signing in, open **Comm Guide** in the navigation or **Ask OmniGuide** on a screen. New users can get help before joining an organisation. On the sign-in page, expand **Getting started with Community OS**.

| Try asking | What to expect |
| --- | --- |
| What can I do here? | Instructions for the screen beneath the help dialog |
| How do I invite a new user? | Invitation steps for managers or a way to request help for other roles |
| What next? | A related task when the previous answer has a next step |
| How many members do we have? | Current membership count for the selected organisation |
| Find resource: meeting notes | Up to five recent accessible title matches. Opening a result checks access again |
| Show my progress this month | Personal goals due this UTC month in this organisation |
| Show our progress this year | Completed goals for that UTC year. The Owner can see totals and publish a review for members |

The guide covers the active workspace, including account settings, onboarding, Home, membership, Resources, Goals, Diary, Messages, Acti-Roll and Security Vault. Use the Open buttons to follow the steps yourself. Instructions are reviewed English-language help records. An ambiguous request may need clarification. The guide has no open web access, automated actions or general-purpose reasoning model.

## Local setup

The standard [setup](../README.md) works without a key or a network service. The server checks two locations on startup, in order.

1. An authorised local installation at `.omniguide/engine.mjs` in this project.
2. A sibling checkout at `../Project-OmniGuide/src/engine.js`.

The optional engine is distributed separately. Keep it outside the public source tree and the web server's `dist` directory. The server verifies the pinned SHA-256 after normalising CRLF line endings and imports those exact bytes. If neither location has the reviewed version, the built-in local search uses the same records, links and access checks. Set `COMM_GUIDE_SEARCH=local` before starting the server to select it explicitly. The status under the guide name reports the mode after the first question. Restart the server after changing the module.

Check the selected engine in the project root with Node 24.

```sh
node --input-type=module -e "import { engine } from './governance/guide/engine.ts'; console.log(engine)"
node --test tests/guide.test.ts
```

## Scope and maintenance

- The server authenticates every question. It derives the role from current membership and filters the help index before matching. The browser supplies the screen name and one previous topic ID as hints. Neither grants access.
- Live answers use the same visible resource list and goal statistics as the app. The search engine receives only reviewed help records and a question. It gets no database handle. The guide does not search message bodies, diary entries or document content.
- The browser retains at most 12 turns in memory. Clear chat, leaving the guide or refreshing the workspace clears them. Previously displayed information cannot be recalled from a viewer. Prompts and answers are never saved in the application database. Existing denial logging and normal resource read auditing still apply.
- Keep personal data and secrets out of questions. The input checks catch only some obvious patterns. The prototype is for local evaluation with fictional data.
- Maintain the articles in `governance/guide/` alongside product changes. Include the actual UI label, supported roles, common questions, steps and a destination. Extend the tests for new flows, including the restricted role. Review a new engine version and test both search modes before changing the pin.
- No database migration or new runtime dependency is required. To roll back the integration, revert the change, rebuild and restart the app. Keep the existing private database folder intact.
