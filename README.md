# ChurnGuard — Customer Retention & Decision Support Platform

Web application built with **HTML5, CSS3, and Vanilla JavaScript** (using `localStorage` for client-side persistence) to monitor customer churn risk, support retention decisions, and track decision telemetry.

## Key Features

- **Authentication & Role-Based Access**: Sign-in flow with session persistence and role-aware navigation (`Manager` and `Admin`).
- **At-Risk Customer Monitoring**: Interactive table with filtering by risk level (`Critical`, `Medium`, `Low`), subscription plan (`Enterprise`, `Pro`, `Basic`), and real-time company search.
- **Automated Churn Diagnostics (`calculateChurnDiagnostic`)**: Calculates a predictive churn score (`0–100%`), classifies risk tiers, highlights key risk factors (monthly usage time, error tickets, and CSAT rating), and recommends retention actions.
- **Decision Support Modal & HCI Telemetry**: Measures decision analysis time per customer and logs retention actions, notes, timestamps, and users into `localStorage`.
- **Executive Dashboard & Admin Users View**: Displays summary KPIs, risk distribution, decision history logs, and system users.

## Project Structure

```text
├── index.html   # Main UI views, filters, tables, and diagnostic modal
├── styles.css   # Layout, badges, tables, and modal styling
├── churn.js     # Churn score calculation, risk classification, and recommendations
├── storage.js   # Seed data, authentication/session helpers, and localStorage persistence
└── app.js       # UI rendering, filtering, timers, and event handlers