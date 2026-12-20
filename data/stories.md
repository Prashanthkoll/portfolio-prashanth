# Real-World Engineering Stories & Problem-Solving Log

> Sanitized real-world engineering case studies (secrets, keys, and internal IPs removed).
> Automatically indexed by **Ask Prashanth AI** and used for crisp, truthful job-application answers.

## Expligence Technologies — Replacing Broken Flutter Pusher Plugin with Custom WebSocket Real-Time Chat (Chatify)
- **Role / Context:** Software Intern (Sep 2025 – Dec 2025), pet care platform (Web admin panel + Flutter Android app + PHP Laravel backend).
- **Technologies:** Flutter (Dart), PHP Laravel, Laravel Sanctum, Chatify, self-hosted Laravel WebSockets (Pusher protocol), StreamController/StreamBuilder, REST APIs, MySQL.
- **Problem Faced:** The existing `laravel_flutter_pusher` Flutter plugin was broken and unreliable for real-time messaging, while basic HTTP polling introduced a noticeable 3-second delivery delay and lacked instant typing indicators and read receipts.
- **How I Solved It:**
  - Designed a clean, modular Flutter integration layer (`chatify_bootstrap.dart`, `websocket_service.dart`, `chatify_pusher_config.dart`, `chatify_api_endpoints.dart`, `server_chat_repo.dart`, `server_message_repo.dart`, `server_uploader.dart`) separating connection management, repository logic, and UI (`chat_screen.dart`, `message_screen.dart`).
  - Implemented a custom WebSocket client speaking the Pusher protocol directly against a self-hosted Laravel WebSockets server using Sanctum-authenticated private channels (`private-chatify.{userId}`).
  - Handled real-time events for new messages (`messaging` & `client-contactItem`), typing indicators (`client-typing`), and read receipts (`client-seen`), alongside paginated message history, image/file/emoji attachments, and auto-reconnection.
  - Added a hybrid **3-second polling backup** so messages still arrive reliably during temporary WebSocket drops or flaky mobile networks.
  - On the Laravel backend, integrated Chatify web and Sanctum API controllers, `ChMessage` and `ChFavorite` models, database migrations (active status, avatar, dark mode, messenger color, messages, favorites), broadcasting/WebSocket config, and Blade web views.
- **Result / Impact:** Eliminated the 3-second polling lag and delivered instant, reliable two-way messaging across web and Flutter Android with clean separation of concerns.

## Expligence Technologies — Branch-Based Booking System Refactor (5 Services + 1 Exception)
- **Role / Context:** Software Intern (Sep 2025 – Dec 2025), pet care web & Flutter mobile apps.
- **Technologies:** Flutter (Dart), PHP Laravel, REST APIs, Blade, API Resource Transformers, MySQL.
- **Problem Faced:** The backend defaulted bookings to the first branch instead of the customer's chosen location, and the mobile booking flow forced employee selection across nearly every service type, creating unnecessary friction and inconsistent booking displays.
- **How I Solved It:**
  - Enabled branch management in the Laravel admin panel (`BranchController`, Blade datatable view) and added a customer-facing branch search API endpoint.
  - Updated `BookingsController` to persist the user-selected branch instead of auto-defaulting to the first branch.
  - Standardized API responses across **7 booking transformers** (`BookingBoardingResource`, `BookingDaycareResource`, `BookingGroomingResource`, `BookingTrainerResource`, `BookingVeterinaryResource`, `BookingWalkerResource`, and `BookingListResource`) using `BranchDetailResource` / `BranchResource`.
  - Refactored the Flutter booking flow and booking cards/detail screens to display branch name and branch image across **5 service types** (Grooming, Boarding, Daycare, Training, Veterinary), while cleanly preserving employee selection and details specifically for **Walker** bookings as an explicit business-rule exception.
- **Result / Impact:** Simplified booking UX end-to-end across web and mobile and ensured consistent branch data across every API response.

## Expligence Technologies — Multi-File Pet Medical Reports Feature (Web & Flutter)
- **Role / Context:** Software Intern (Sep 2025 – Dec 2025), pet care web & Flutter mobile apps.
- **Technologies:** Flutter (Dart), PHP Laravel, Spatie-style Media Collection (`medical_reports`), File Picker, REST APIs.
- **Problem Faced:** Pet owners had no centralized place on pet profiles to upload, store, or share heterogeneous health records (X-ray photos, PDF lab reports, and treatment videos).
- **How I Solved It:**
  - Added multi-file picker support on Flutter with file-type validation for images, PDFs/documents, and videos, plus a responsive view/download gallery.
  - Updated Laravel `PetsController` (`update` and `destroy` methods) to isolate `medical_reports` uploads into a dedicated media collection separate from `pet_image`, handle safe deletion, and serialize report URLs in `PetDetailsResource` and `PetResource`.
- **Result / Impact:** Gave pet owners a centralized pet health record hub that makes sharing documents with vets and service providers straightforward.

## Innovyx Tech Labs — Fixing Double Bookings, N+1 Queries & Multi-App Backend Merge
- **Role / Context:** Full Stack Developer Intern (Sep 2026 – Dec 2026), Innovyx Tech Labs, Bangalore.
- **Technologies:** Python, Django, REST APIs, PostgreSQL, Postman, Git/GitHub.
- **Problem Faced:** While integrating separate `Users`, `Rooms`, and `Bookings` backend apps into `main`, testing uncovered database field mismatches, **double-booking bugs**, and **N+1 database query bottlenecks**.
- **How I Solved It:**
  - Created clear documentation for the User Dashboard, Auth & Reservation Lifecycle Module, full project README, and a shared `api_contract.md` so backend and frontend stayed aligned.
  - Merged apps incrementally via feature branches, testing each module's endpoints in Postman before integration.
  - Fixed database schema/field mismatches, resolved the double-booking issue, optimized **N+1 queries**, and added **API pagination** before final regression testing and merging to `main`.
- **Result / Impact:** Delivered a stable, paginated booking API with consistent contracts and faster query performance.

## Innovyx Tech Labs — Full-Stack Dashboard, Google OAuth, QA Bug Hunt & WebP Optimization
- **Role / Context:** Full Stack Developer Intern (Sep 2026 – Dec 2026), Innovyx Tech Labs, Bangalore.
- **Technologies:** React, Django, Google OAuth, Charts/Bar Graphs, WebP, Responsive CSS.
- **Problem Faced:** Fragmented frontend layouts, missing analytics/social sign-in, heavy image assets, and multiple functional defects across Admin and User web apps.
- **How I Solved It:**
  - Refactored the frontend with a unified global layout, Login, Welcome User Dashboard, and booking cancellation UI, then connected frontend to backend APIs.
  - Implemented **Google Login** and dynamic **bar-graph analytics**.
  - Conducted structured end-to-end testing that uncovered **27 bugs in the Admin app and 9 bugs in the User app**, then prioritized and fixed defects while converting images to **WebP** to improve page load performance.
- **Result / Impact:** Improved reliability across both portals and significantly lighter media payloads.

## Innovyx Tech Labs — WearPass Marketplace Flows (Filters, Rent/Buy/Sale & Checkout)
- **Role / Context:** Full Stack Developer Intern (Sep 2026 – Dec 2026), WearPass application at Innovyx Tech Labs.
- **Technologies:** React, Responsive UI, REST APIs, Multi-Account QA Testing.
- **Problem Faced:** Complex listing modes (**Rent**, **Rent & Buy**, **Sale-only**) had conditional rendering and item-creation bugs, and mobile checkout needed smoother filtering and address editing.
- **How I Solved It:**
  - Built responsive mobile-ready UI with multi-color selection, flexible login, category options, image uploads, and **city filters** connected directly to item listings.
  - Fixed conditional rendering and creation errors across **Rent**, **Rent & Buy**, and **Sale-only** items, fixed banner button alignment, and added **edit-address during checkout**.
  - Verified rent and buy booking flows end-to-end across multiple user accounts.
- **Result / Impact:** Smooth, accurate multi-mode marketplace checkout and filtering across desktop and mobile.

## Innovyx Tech Labs — Billing / Payment Management System (Dec 3 – Dec 17, 2026)
- **Role / Context:** Full Stack Developer Intern — final sprint (Dec 3 – Dec 17, 2026) at Innovyx Tech Labs.
- **Details:** Worked on the **Billing / Payment Management System** through the final working day (`17 Dec 2026`). *(Add exact stack, challenges, and features here for deeper Q&A coverage.)*

## Final-Year IEEE Project — Safeguarding Journeys: Intelligent Driver Monitoring System (Newspaper Featured)
- **Role / Context:** B.Tech Electronics & Communication Engineering final-year project (Jan 2024 – May 2024), MITS Madanapalle.
- **Publication:** Published in **IEEE Xplore Digital Library** — International Conference on Smart Systems (`https://ieeexplore.ieee.org/document/10561317`).
- **Media Recognition:** **Featured in newspaper coverage** for real-world road safety impact.
- **Technologies:** Raspberry Pi, Python, OpenCV, facial recognition, alcohol sensors, GPS tracking.
- **Core Capabilities (Verified):**
  - Built an edge-computing driver safety system running on **Raspberry Pi** with **97% accuracy** in real-time fatigue detection.
  - Integrated **facial recognition**, **alcohol detection sensors**, and **GPS tracking** into a single embedded safety-monitoring pipeline.
- **Note for Deep Technical Q&A:** Detailed paper sections (exact sensor part numbers, ML/CV threshold equations, alert workflow, testing dataset, and newspaper clipping/name) can be appended here once shared so the chatbot never invents unverified specifics.

## Innovyx Tech Labs — Production LightRAG Chatbot with pgvector (Oct 2026)
- **Role / Context:** Full Stack Developer Intern (Oct 2026), Innovyx Tech Labs website chatbot.
- **Technologies:** LightRAG, pgvector, PostgreSQL, LLMs (Gemini/OpenAI), React/Frontend, REST APIs.
- **Problem Faced:** Needed a production-ready website assistant grounded in real site content (not static hardcoded files) with admin visibility, accurate pricing handling, mobile responsiveness, and consultation booking.
- **How I Solved It:**
  - Evaluated **Normal RAG vs. LightRAG** and Advanced RAG patterns before building the production chatbot using **LightRAG**.
  - Migrated static knowledge files into **PostgreSQL with `pgvector`** for persistent vector storage.
  - Added **admin access to chats**, **pricing handling**, **consultation booking**, demo/marketing video links, and responsive mobile UI.
  - Audited the live production bot to catch and connect all missing site sections, tune the welcome experience, and resolve merge conflicts cleanly before deploying to `main`.
- **Result / Impact:** Live, database-backed AI assistant driving service inquiries and consultation bookings across desktop and mobile.

## Innovyx Tech Labs — EcoPacha Delivery App: Multi-Role Fast2SMS OTP Auth, Redis Cache & SMS Auto-Fill (Nov–Dec 2026)
- **Role / Context:** Full Stack & Mobile Developer Intern (Nov–Dec 2026), EcoPacha Delivery App (Flutter Android + Django + React Admin).
- **Technologies:** Flutter (Dart), Django, Fast2SMS, Redis (isolated DB 2), Android `sms_autofill`, Google Stitch, REST APIs, Postman.
- **Problem Faced:** Customers and delivery partners needed separate, secure authentication without account deletion or blocking of one role accidentally breaking the other; OTP flows also needed rate limiting, clean UX for unregistered numbers, and low-friction mobile entry.
- **How I Solved It:**
  - Designed and built **multi-role authentication** (`user` / `deliveryuser`) supporting primary **Fast2SMS OTP login** alongside **mobile/password login**, with login UI prototyped in **Google Stitch**.
  - Configured an **isolated Redis OTP cache (DB 2)**, **OTP rate limiting**, and Android **`sms_autofill` signing** for seamless **OTP auto-fill & auto-submit** with responsive keyboard handling.
  - Separated error responses cleanly (`MOBILE_NOT_FOUND` vs. `DELIVERY_REGISTRATION_REQUIRED`) so unregistered users and pending partners see accurate prompts.
  - Added dedicated **`is_delivery_blocked`** flag (migration `0040`), isolated Customer self-deletion from Delivery Partner access, and added a web **`/account-deletion`** page (Play Store compliance).
- **Result / Impact:** Verified live Fast2SMS OTP login end-to-end with strong role isolation, rate limiting, and audit-ready security before branch push (`delivery-app`).

## Innovyx Tech Labs — EcoPacha Admin Delivery Approvals, ID Proof Security & Active-Order Guards (Nov–Dec 2026)
- **Role / Context:** Full Stack & Mobile Developer Intern (Nov–Dec 2026), EcoPacha Delivery App & React Admin Portal.
- **Technologies:** Django, React, Flutter (Dart), Postman, Role-Based Access Control (RBAC).
- **Problem Faced:** Admin needed reliable partner onboarding approvals, tamper-resistant ID proof handling, and protection against blocking or deleting delivery partners mid-delivery.
- **How I Solved It:**
  - Built Delivery Partner signup & profile screens (inline email edit, password change, Driving License/ID proof upload, soft account delete) plus **Admin Pending Approvals** filters and confirmation modals.
  - Fixed customer-to-driver pending approval transitions, implemented **verified ID proof lock** + in-app preview for Delivery Partners, and added **Admin Upload/Replace ID Proof** management inside `DeliveryApprovals`.
  - Added **active-order in-flight guards** preventing blocking or hard-deleting partners who have active orders, refined User Logs active/inactive status logic, and verified all endpoints using structured manual & API QA test matrices in Postman.
- **Result / Impact:** Safer partner onboarding lifecycle with zero accidental disruption to active deliveries.

## Innovyx Tech Labs — EcoPacha Performance Optimization, Pagination, Date Filters & Stitch UI (Nov–Dec 2026)
- **Role / Context:** Full Stack & Mobile Developer Intern (Nov–Dec 2026), EcoPacha Delivery App.
- **Technologies:** Flutter (Dart), Django (`select_related` / `prefetch_related`), Google Stitch, Pagination, FCM push analysis.
- **Problem Faced:** Slow loading screens and skeleton flashes on Order Details/Back navigation, overflow/blank-name edge cases (`RangeError`), and unpaginated delivery history lists.
- **How I Solved It:**
  - Optimized Order Details for **instant rendering** (`initialOrder` + Django `select_related`/`prefetch_related`), **zero-skeleton Back navigation**, and in-place **Pick Up** status updates with defensive error guards.
  - Implemented backend **pagination**, date/status filtering, and a **`CustomDateRangePicker`** with direct date entry for Delivery History & Admin tables.
  - Redesigned the **Delivery Dashboard**, **OTP Login**, and **compact Order Cards** via **Google Stitch**; fixed blank-name `RangeError` and search/count overflow issues; analyzed multi-stop route/slot optimization and FCM push notification reuse.
- **Result / Impact:** Significantly snappier mobile UX and scalable paginated history/admin views.

## Innovyx Tech Labs — IT Background Verification (BGV) & HRMS Research (Oct–Nov 2026)
- **Role / Context:** Full Stack Developer Intern (Oct–Nov 2026), product research sprint.
- **Details:** Researched real-world Indian BGV verification portals (eCourts, Passport Seva PCC, EPFO UAN, DigiLocker/NAD, Form 26AS), L1–L5 automation tiers, and HRMS modules; authored executive HTML/PDF/PPT decks and vendor workflow case studies.

## Key Engineering Strengths & Working Style (Evidence-Backed)
- **End-to-End Ownership:** Builds and connects all layers — React web UI, Flutter Android apps, Django/DRF/FastAPI/Laravel APIs, PostgreSQL/Redis, AI RAG pipelines, and Docker + Nginx reverse-proxy deployments.
- **Debugging & Performance Focus:** Diagnosed and fixed real bottlenecks — N+1 database queries, double-booking bugs, 3-second chat polling lag (replaced with custom WebSockets), instant Order Details rendering (`select_related`/`prefetch_related`), and uncovered 27 Admin + 9 User bugs during QA.
- **Security & Privacy First:** Applies isolated Redis OTP caching (DB 2), rate limiting, verified ID proof locks, active-order deletion guards, honeypot spam protection, and never exposes private credentials or sensitive documents publicly.
- **Clear Documentation & Fast Prototyping:** Writes `api_contract.md`, module docs, and QA test matrices; moves quickly from Google Stitch UI concepts to working, tested code.
- **Location Policy:** Based in Bangalore, India (city-level only — full residential/permanent address is kept private and shared only during formal HR onboarding).
