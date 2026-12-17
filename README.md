# Ausym

Calm, gentle learning and communication for autistic children. Next.js (App Router) + TypeScript + Tailwind, PostgreSQL, email-code sign-in via Resend.

## What's built
**Account and setup**
1. Sign in by default with an email and a 6-digit code (no passwords). "Create an account" is a link under the button
2. About you: parent or carer, teacher, or therapist
3. Add children (database-enforced limit of 4 per account)
4. Child details with 8 animal avatars, level, communication and sensory comfort
5. Choose which child is learning. The 4 setup steps are shown only while someone is signing up

**Learning (per child)**
- Learning home with Now / Next from today's plan, Academics, Games, Speech
- Always-there strip: Help, Stop, Toilet, Break (calm break screen)
- Math: Counting, Number groups, Putting together
- Read: Letters, Words and pictures
- Write: Trace and write (L4 asks the child to write their own name)
- Concepts: Colours, Shapes, Big and small, Which is different?
- Games: Matching, Memory, Puzzle
- Speech board with feelings, wants, actions, people, food, "My words" and starter phrases

**Grown-ups area**: children (edit/remove), progress (with a gentle level suggestion), learning (level, Now/Next plan, custom words), account.

## How the level changes lessons
Levels never change on their own. A grown-up sets them (Settings, Learning).

| | 1 Introduce | 2 Practise | 3 Apply | 4 Independent |
|---|---|---|---|---|
| Answers to pick from | 2 | 3 | 4 | 4 |
| Questions per session | 3 | 4 | 5 | 6 |
| Biggest number | 3 | 5 | 8 | 10 |
| Hint (right answer glows) | after 1 wrong try | after 2 wrong tries | none | none |
| Question read aloud | automatically | automatically | tap to hear | tap to hear |
| Matching / Memory pairs | 2 | 3 | 4 | 6 |
| Puzzle pieces | 2 (ghost picture) | 4 (ghost picture) | 6 | 9 |
| Tracing guide | bold letter | dotted letter | faint letter | none |
| Speech tiles per group | 4 | 6 | 12 + starters | 12 + starters |

Everything a child does is saved (`learning_events`): stars, tries and finished activities. Wrong answers are never counted against a child.

## Run it
```bash
npm install
cp .env.example .env.local     # then fill in the real values
npm run db:migrate             # creates or updates the `ausym` schema and tables (safe to run again)
npm run dev                    # http://localhost:3000
```

### .env.local
| Variable | Value |
|---|---|
| `DATABASE_URL` | Supabase connection string with your real user and password |
| `RESEND_API_KEY` | Your Resend key. Leave empty in development and the sign-in code is printed in the terminal instead |
| `EMAIL_FROM` | `Ausym <no-reply@no-reply.onecv.co>` for now. Change when the Ausym domain is verified in Resend |
| `AUTH_SECRET` | A long random string: `openssl rand -hex 32` |

Never commit `.env.local` or paste keys into chat.

## Notes
- Tables live in their own `ausym` schema, so they sit safely beside anything else in the Supabase `postgres` database.
- Codes last 10 minutes, allow 5 tries, and each email can request 5 codes an hour. Sessions are an httpOnly cookie valid for 30 days; only a hash is stored.
- Only a nickname, age range and avatar are stored for each child. No photos or full names.
- The privacy and terms wording is placeholder and needs legal review (India DPDP Act 2023; COPPA and GDPR children's rules if you sell there).

## Voice

The animal friend speaks with one recorded voice (Kokoro "Heart", pitched up a little). Every fixed line is an audio
file in `public/audio`, listed in `public/audio/manifest.json`. Anything not recorded (a custom word, text typed on the
speech board) falls back to the browser voice.

To add or change lines:

```bash
npx tsx scripts/list-phrases.ts     # collects every spoken line into scripts/phrases.json
python3 scripts/make-voice.py       # makes any missing audio files (setup steps are at the top of the script)
```

New fixed lines go in `lib/phrases.ts`. Delete `public/audio/*.mp3` first if you change the voice or pitch.
