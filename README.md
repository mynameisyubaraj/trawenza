# Trawenza

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://trawenza.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/74afea75-9f30-4eb5-aca6-52c9eba588e1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Accounts

Accounts now use Lovable Cloud, as approved by the owner. Email/password registration collects full name and a 10-digit phone number; profiles are private to their owner. Confirm the email before signing in. `/login`, `/register`, and `/auth` share the account form; `/reset-password` handles recovery links. `/dashboard/*` requires a verified session. Cloud manages password hashing, JWT issuance, token persistence and refresh. Do not copy tokens or private credentials into application code.

The generated `.env` contains only public Cloud connection configuration and must be included when publishing. `VITE_API_URL` is now optional and applies only to the remaining external contact API; accounts do not require it. Payment and booking screens remain explicitly labelled previews. Publish the updated site to make the Cloud account flow available at the live website.
