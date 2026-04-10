# Tierloom Client

Frontend workspace for Tierloom, an identity-first creator platform built on top of a NestJS and Prisma backend.

## Start Here

If you want product and system context before touching UI or routes, read:

- [architecture.md](./architecture.md)
- [product-execution-plan.md](./product-execution-plan.md)

That document explains:

- what Tierloom is trying to become
- how the backend schema is structured
- what each actor needs
- what major product surfaces we should build
- which creative ideas fit naturally on top of the existing schema

The execution plan explains:

- why `/` should stay marketing for now
- why `/pulse` should become the authenticated product home
- how the feed should feel without rigid sidebars
- which route groups and layout shells we should introduce
- the recommended implementation order for upcoming modules
So I would structure it like this:

/ = marketing in page.tsx
/pulse = authenticated product home
/discover = creator search and saved lists
/campaigns = opportunities and campaign management
/inbox = messaging and notifications
/u/[username] = public identity profile
/kit/[slug] = public media kit
/workspace/[slug] = brand or agency operations
/deals/[id] = execution room


## Local Development

Run the client:

```bash
pnpm dev
```

Open `http://localhost:3000`.

## Important Context

- this client is being designed against the backend schema in `../server/prisma/schema.prisma`
- the schema is richer than the currently exposed API in some areas
- the product should be treated as a creator identity and trust platform first, not only a campaign marketplace

## Current Core Areas

- marketing landing page
- auth
- role-aware onboarding
- creator, brand, and agency product foundations

## Backend References

For backend source-of-truth context, use:

- `../server/prisma/schema.prisma`
- `../server/architecture.md`
- `../server/src/main.ts`
- `../server/src/app/app.module.ts`
