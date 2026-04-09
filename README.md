# Fosstar Client

Frontend workspace for Fosstar, an identity-first creator platform built on top of a NestJS and Prisma backend.

## Start Here

If you want product and system context before touching UI or routes, read:

- [architecture.md](./architecture.md)

That document explains:

- what Fosstar is trying to become
- how the backend schema is structured
- what each actor needs
- what major product surfaces we should build
- which creative ideas fit naturally on top of the existing schema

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
