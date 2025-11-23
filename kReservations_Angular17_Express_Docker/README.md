# Angular 17 (Standalone, CLI Structured) + Express Backend + Docker + Nginx

This project is a fully containerized, full-stack reservation system for Kafè, a high-demand restaurant that accepts reservations from July 24 to July 31 between 6 PM and 10 PM, in 30-minute slots.

It is implemented using:

Angular 17 (Standalone Components, CLI-style project, ESBuild builder)

Express.js Backend

Dockerized Build with Nginx Reverse Proxy

Automatic availability checking + alternative suggestions

Multi-step reservation flow (SPA)

📂 Project Structure
kReservations/
│
├── docker-compose.yml
│
├── backend/
│   ├── server.js              # Express REST API
│   ├── package.json
│   ├── Dockerfile
│
└── frontend/
    ├── package.json
    ├── angular.json
    ├── tsconfig*.json
    ├── Dockerfile             # Angular build + Nginx final stage
    ├── nginx.conf             # API proxy + SPA routing
    └── src/
        ├── index.html
        ├── main.ts            # Standalone bootstrap
        ├── styles.css
        └── app/
            └── app.component.ts

🚀 Quick Start
1. Install Docker Desktop

Install Docker Desktop for your platform:

Windows → https://docs.docker.com/desktop/install/windows-install/

macOS → https://docs.docker.com/desktop/install/mac-install/

Linux → https://docs.docker.com/desktop/install/linux-install/

2. Run the entire application

From the project root:

docker-compose up --build


This will:

🔧 Build Backend

Install dependencies

Start Express server on port 4000

🏗 Build Frontend

Install Angular 17 + dependencies

Build Angular with production mode (ng build)

Bundle using ESBuild

Copy build output into Nginx image

Start REST-proxied frontend on port 3000

🌐 Application URLs
Service	URL
Frontend (Angular SPA)	http://localhost:3000

Backend API	http://localhost:4000/api

API Config	http://localhost:4000/api/config

API Reservations List	http://localhost:4000/api/reservations
📅 Reservation Rules Implemented
Available Dates

July 24 – July 31 (8 days)

Available Times

Every half-hour from 18:00 to 21:30

Each reservation lasts 2 hours.

Supported Dining Regions
Region          Max Per Table	Children	Smoking	Capacity
Main Hall  	    12	                Yes	        No	24
Bar             4	                No	        No	8
Riverside	    8	                Yes	        No	16
Riverside (Smoking)	6	            No	        Yes	6

Additional Constraints

1–12 guest parties allowed

No multiple tables per reservation

No multiple overlapping reservations per user

🔁 Continuous Availability Checking

Throughout the multi-step process, the SPA automatically:

Polls the backend every 5 seconds

Detects when a region becomes unavailable

Suggests alternative compatible regions

Prevents impossible reservations early

🧭 Multi-Step SPA Flow

The Angular frontend provides a guided reservation wizard:

Select Date & Time

Enter Name

Enter Email & Phone

Party Details & Region

Party size

Region

Children count

Smoking preference

Birthday / celebrant name

Review Page

Edit any field

Availability rechecked

Confirmation

Final details shown

Backend stores reservation

🖥 Backend API (Express)
GET /api/config

Returns:

Allowed dates

Available times

Region constraints

POST /api/check

Validates reservation without saving.

Returns:

{ ok: true } OR

{ ok: false, errors: [...], alternatives: [...] }

POST /api/reservations

Final confirmation endpoint.

GET /api/reservations

Returns all saved reservations (in-memory store).

🌐 Nginx Configuration

nginx.conf handles:

1. SPA fallback routing
location / {
    try_files $uri /index.html;
}

2. Backend API Proxy
location /api/ {
    proxy_pass http://backend:4000/api/;
}

3. CORS + real IP forwarding
🐳 Docker Architecture
Frontend Build (multi-stage)

Node image:

Install Angular CLI dependencies

Build SPA

Nginx image:

Serve static Angular files

Proxy backend

Backend

Node image

Lightweight Express server

Shared Docker network with frontend



📦 Environment Requirements
Node

Node 18 (used in Docker)

Angular

Angular CLI 17.3

Docker

Docker Desktop recommended

Minimum resources:

4GB RAM

2 CPUs

3GB free disk


Screenshots of application :
![langing page](image.png)
![step2](image-1.png)
![step3](image-2.png)
![Review sceen](image-4.png)
![confirmation](image-5.png)