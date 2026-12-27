# Firsthand

**Ask anyone to show you.**

Send a link. They record their screen in the browser. You get the video.
No account and nothing to install for the person recording.

## How it works

1. Create a link with your question
2. They open it and record their screen
3. The video appears in your list and in Slack

## Built with

React, TypeScript, NestJS, PostgreSQL, Redis, Cloudflare R2

## Run it

You need Node 24 and Docker.

```bash
npm install
cp apps/api/.env.example apps/api/.env
docker compose up -d
npm run db:migrate --workspace=api
npm run dev
```

Start the API in a second terminal with `npm run dev:api`.
