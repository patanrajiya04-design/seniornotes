# Seniornotes

Interview experiences and subject tips written by seniors, for the juniors coming after them.

**Live:** https://seniornotes-seven.vercel.app

![Seniornotes feed with filters](docs/screenshot.png)

## Why

The best placement and exam advice lives in old WhatsApp chats and disappears when a batch graduates. Seniornotes keeps it in one place you can search.

## Features

- Read without signing in
- Sign in with Google to post and upvote
- Share an interview experience or a subject tip
- Filter by company or subject, branch and passing-out year, or search the text
- Sort by most upvoted or newest
- One upvote per person per note, tap again to take it back
- Delete your own notes
- Works on phones

## Tech

React + Vite, Firebase Authentication (Google) and Cloud Firestore. Deployed on Vercel.

## How one upvote works

Each upvote creates a small document at `users/{you}/votes/{note}`. The app writes that document and adds 1 to the note's counter in a single batch. [firestore.rules](firestore.rules) accepts the two changes only together, so the counter cannot be bumped twice or edited by hand. Filtering and sorting happen in the browser over the newest 300 notes. The code is in [src/logic.js](src/logic.js) and tested in [test.js](test.js).

## Run it

```bash
git clone https://github.com/patanrajiya04-design/seniornotes.git
cd seniornotes
npm install
npm test            # logic tests
npm run dev         # needs a .env, see below
```

Try the UI without Firebase: open `/?demo`.

### Firebase setup

1. Create a project at https://console.firebase.google.com
2. Build > Authentication > Get started > Sign-in method > turn on Google
3. Build > Firestore Database > Create database (production mode)
4. Project settings > Your apps > Web app (`</>`) > copy the config
5. Copy `.env.example` to `.env` and fill the six `VITE_FIREBASE_*` values
6. Publish the rules: Firestore Database > Rules > paste [firestore.rules](firestore.rules) > Publish
7. After deploying, add your site domain under Authentication > Settings > Authorized domains

## Security

The Firebase web config is not secret. Access is locked by [firestore.rules](firestore.rules): notes are public to read, you can only post under your own name, the only edit allowed is your own vote, and only the author can delete a note. `.env` is git-ignored.
