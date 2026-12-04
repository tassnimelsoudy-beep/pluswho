
# PlusWho?

**Good plans. Better company.**

A full-stack event management platform that lets hosts create shareable invitations, track RSVPs in real time, and manage guest attendance without requiring guests to create an account.

[Live Demo](https://pluswho1.vercel.app/)

## Preview

## Application Preview

### Guest Invitation & Live Countdown
![Invitation Page](screenshots/preview.png)

### Host Dashboard
![Host Dashboard](screenshots/dashboard.png)

### Authentication
![Login Page](screenshots/login.png)


![PlusWho Preview](screenshots/preview.png)

## Features

- Secure user authentication and session management
- Create, edit, and delete events
- Shareable event invitation links
- Dynamic live countdown timers
- Account-free guest RSVP submissions
- Real-time attendance tracking across connected clients
- Private guest lists for event hosts
- Persistent RSVP responses using browser-based UUID tokens
- Responsive, custom-designed interface

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| TypeScript | Type safety |
| CSS3 | Responsive UI design |
| Supabase | Backend infrastructure |
| PostgreSQL | Relational database |
| PL/pgSQL | Database functions and triggers |
| Supabase Auth | Authentication |
| Supabase Realtime | Live attendance synchronization |
| Vite | Build tooling |
| Vercel | Production deployment |

## Technical Highlights

- Event-driven architecture using PostgreSQL triggers and WebSocket subscriptions.
- Row Level Security (RLS) policies restricting access to private event and guest data.
- Database upsert operations and composite unique constraints to prevent duplicate RSVPs from the same browser.
- Controlled RPC functions supporting account-free guest interactions.
- Cascading foreign key constraints for event and RSVP deletion.
- Fallback polling for real-time connection interruptions.

## Architecture

React + TypeScript → Supabase API → PostgreSQL

PostgreSQL Triggers → Realtime Broadcast → React UI Updates

## Project Status

Deployed MVP. Additional security testing, spam prevention, and usability improvements are planned.
