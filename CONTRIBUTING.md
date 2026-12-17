# Contributing

Use a private feature branch and Node 24. Start with npm ci. Keep authorisation in governance/workspace.ts and event sequencing in governance/audit.ts. Use typed inputs, bound SQL parameters and small changes. Include success and rejection cases using disposable accounts. Check npm run lint, npm test and npm run build. Rehearse changed screens at desktop and mobile widths.

In the pull request describe data ownership, migration and rollback impacts, tests and remaining limitations. Do not include local databases, real account details, cloud configuration or secrets. Report sensitive findings directly to the owner through a private channel. Avoid public issues containing personal data or sensitive details. Public release and licence selection require the owner's decision.
