# gator

gator is a command-line RSS feed aggregator built with TypeScript, PostgreSQL, and Drizzle ORM.

It allows users to register, follow RSS feeds, collect posts from feeds, and browse the latest posts directly from the terminal.

## Requirements

Before running gator, you need:

- Node.js
- PostgreSQL
- npm

Install dependencies:

```bash
npm install


Database Setup

Make sure PostgreSQL is running:

sudo service postgresql start

Create the database:

createdb gator

Run migrations:

npx drizzle-kit migrate
Configuration

gator uses a config file to store the database connection and current user.

Create this file:

~/.gatorconfig.json

Example:

{
  "db_url": "postgres://postgres:postgres@localhost:5432/gator",
  "current_user_name": ""
}
Running the program

Start commands using:

npm run start <command>
Commands
Register a user
npm run start register username

Example:

npm run start register kahya
Login
npm run start login username

Example:

npm run start login kahya
Add a feed
npm run start addfeed "Feed Name" "Feed URL"

Example:

npm run start addfeed "Hacker News RSS" "https://hnrss.org/newest"
Follow a feed
npm run start follow "feed-url"

Example:

npm run start follow "https://hnrss.org/newest"
Unfollow a feed
npm run start unfollow "feed-url"
List followed feeds
npm run start following
Aggregate posts

Fetch RSS posts continuously:

npm run start agg 10s

The argument controls how often feeds are collected.

Examples:

npm run start agg 1m
npm run start agg 1h
Browse posts

Show latest posts:

npm run start browse

Limit the number of posts:

npm run start browse 5
Technologies
TypeScript
Node.js
PostgreSQL
Drizzle ORM
RSS
