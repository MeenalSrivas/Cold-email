Coldmail

Discover relevant startups. Find the right people. Start meaningful conversations.

Coldmail is a startup discovery and cold-email assistance platform designed to help job seekers identify relevant startups, discover their founders and professional contacts, and find verified professional email addresses for personalised outreach.

Problem Statement

Finding opportunities at early-stage startups can be difficult. Many startups do not have active job listings, and reaching the right people often requires manually researching companies, identifying founders or relevant employees, and finding their professional contact information.

Coldmail aims to simplify this process by bringing startup discovery, contact discovery, email enrichment and career-based matching into one platform.

Key Features

Professional Profile: Collects a user's education, experience, technical skills and projects.

Career Preferences: Allows users to specify preferred roles, technologies, industries, startup stages and locations.

Startup Database: Maintains a database of Indian startups sourced initially from Y Combinator.

Founder Discovery: Identifies founders and links them to their respective startups.

Email Enrichment: Uses Skrapp API to find professional email addresses and retrieve their verification status.

Source Tracking: Maintains information about where individual data fields originated.

Tech Stack

Layer

Technology

Frontend

React.js, Vite, CSS

Backend

Node.js, Express.js

Database

MongoDB Atlas

ODM

Mongoose

Startup Data

ReefAPI (Y Combinator)

Email Discovery

Skrapp API

Development Assistance

ChatGPT

Architecture

The application consists of three primary components:

Frontend: Collects professional background and career preferences through an onboarding workflow.

Backend: Handles profile management, startup imports, founder discovery and external API integrations.

Database: Stores startup information, associated people, email details and source metadata.

Data Pipeline

Fetch Indian startup information from the Y Combinator directory through ReefAPI.

Store startup records in MongoDB.

Retrieve founder information through the company-profile endpoint.

Link founder records to their respective startups.

Use Skrapp API to discover professional email addresses.

Store email addresses, verification status and source information.

Database Models

Startup

Stores:

Company name and description

Website and LinkedIn URL

YC company ID and batch

Industry and business classification

Location

Team size

Technology stack

Source metadata

Person

Stores:

Name and current designation

Associated startup reference

Founder status

LinkedIn and other professional profile URLs

Professional email

Email verification status

Email discovery attempts

Source metadata

Project Setup

Prerequisites

Node.js

npm

MongoDB Atlas account

ReefAPI API key

Skrapp API key

1. Clone the repository

git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Cold-email

2. Install dependencies

Backend:

cd server
npm install

Frontend:

cd ../client
npm install

3. Configure environment variables

Create a .env file inside the server directory:

PORT=5000
MONGO_URI=your_mongodb_connection_string
REEF_API_KEY=your_reefapi_key
SKRAPP_API_KEY=your_skrapp_api_key

For the frontend, configure the environment variables required by the application, including the Google OAuth client ID if Google authentication is enabled.

Important: Never commit API keys, database credentials or other secrets to GitHub.

4. Run the backend

cd server
npm start

5. Run the frontend

Open another terminal:

cd client
npm run dev

The frontend will be available at the local development URL displayed by Vite.

Data Import Scripts

The backend includes scripts for importing and enriching data:

npm run import:yc

Imports Indian YC startups into MongoDB.

npm run import:founders

Imports founder information for the configured pilot set of startups.

Email enrichment is being developed using the Skrapp API.

Current Implementation Status

Feature

Status

Frontend onboarding

Implemented

MongoDB connection

Implemented

Startup database import

229 startups imported

Founder discovery

Tested on 5 startups

Founder records

12 records in MongoDB

Skrapp API authentication

Tested successfully

Skrapp email discovery

Successfully tested

Bulk email enrichment

Pending

Career matching and ranking

Planned

Personalised cold-email generation

Planned

Automated email sending

Planned

Future Scope

Expand startup coverage beyond Y Combinator.

Enrich founder and employee information through permitted sources.

Automate professional email discovery and verification.

Implement career-preference-based startup matching.

Generate contextual and personalised cold emails.

Introduce background jobs, API credit tracking and scheduled data refreshes.

Project Philosophy

Coldmail is designed around relevance rather than volume.

The goal is not simply to send more emails, but to help people discover suitable opportunities and initiate thoughtful, informed professional conversations.
