# AI Usage Documentation

## 1. AI Tools Used
- Windsurf Cascade (Claude Sonnet) — used as a coding assistant for planning and implementation  

---

## 2. Prompts Given

- I shared the full backend assignment with AI and asked for help in planning the implementation.

- For important decisions, AI suggested multiple options, and I selected the most suitable ones:

  - **Tech stack:** AI suggested Node.js + Express, FastAPI, and Django → I chose **Node.js + Express**
  - **Database:** AI suggested PostgreSQL, MongoDB, SQLite, and in-memory → I chose **MongoDB**
  - **Flow data management:** AI suggested seed-only, admin APIs + seed, or JSON config → I chose **Admin APIs + seed data**

- I asked AI to review the requirements again to identify any missing endpoints or gaps.

- After finalizing the approach, I asked AI to generate the initial implementation (models, APIs, services, and seed data).

---
## 3. What I Modified from AI Output
- Improved seed data question text for better clarity  
- Fixed TypeScript issues by removing implicit `any` types and adding proper types  
- Changed deep-link API structure to be more RESTful  
- Fixed logic in flow service for checkpoint and cross-module handling  
- Verified and adjusted back navigation behavior  

---

## 4. What AI Got Wrong
- Incorrect TypeScript configuration for Node.js environment  
- Seed function export issue (default vs named export)  
- Minor logic issue in cross-module + checkpoint handling  

---

## 5. How I Verified Correctness
- Used TypeScript strict mode to catch type errors  
- Manually tested all API endpoints (start, answer, back, deep-link)  
- Checked edge cases like invalid options and stale links  
- Verified flow logic step-by-step (normal flow, checkpoints, module switching)  
- Ensured all seed data references were correct  

---

## Summary
AI helped speed up development and provided useful suggestions, but I reviewed all code, made necessary corrections, and verified the logic to ensure correctness.