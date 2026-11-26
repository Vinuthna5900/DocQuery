# DocQuery AI: Secure Company Knowledge Assistant (Team 13)

```
DocQuery-AI/
├── backend/    Spring Boot + MySQL (JWT auth, roles, upload, permissions, Q&A, history)
└── frontend/   React + Vite (landing, signup, login, workspace, admin dashboard)
```

## Requirements
- Java 17+ and Maven 3.9+
- Node.js 18+
- Docker Desktop (for MySQL), or a local MySQL 8 with a database named `docquery_ai`

## Run it
```
# terminal 1
cd backend
docker compose up -d
mvn spring-boot:run

# terminal 2
cd frontend
npm install
npm run dev
```
Wait until the backend window shows `Started DocQueryApplication`, then open the frontend.
Backend: http://localhost:8080   Frontend: http://localhost:5173 (keep this port, the backend's CORS allows only it)

## First admin
Public signup always creates an employee. Register an account in the app, then run in MySQL:
```sql
USE docquery_ai;
UPDATE app_users SET role='ADMIN' WHERE email='your-email@example.com';
```
Log in again to get the admin role. With Docker you can run it with:
`docker exec -it docquery-mysql mysql -uroot -proot docquery_ai -e "UPDATE app_users SET role='ADMIN' WHERE email='your-email@example.com';"`

## Optional: AI-written answers
Set `OPENAI_API_KEY` (see `backend/.env.example`) before starting the backend. Without it, answers show the matching document excerpts.

More detail: `backend/README.md` and `frontend/README.md`.
