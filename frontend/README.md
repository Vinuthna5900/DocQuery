# DocQuery AI: Frontend (React + Vite)

Frontend for the Team 13 Spring Boot backend. It talks to `http://localhost:8080` by default.

## Run
1. Start the backend first (from the backend folder):
   ```
   docker compose up -d
   mvn spring-boot:run
   ```
2. Start the frontend (from this folder):
   ```
   npm install
   npm run dev
   ```
3. Open http://localhost:5173

The backend only allows requests from port 5173, so keep the frontend on that port.
To use a different backend address, copy `.env.example` to `.env` and edit `VITE_API_URL`.

## Pages
| Route | Page | Who |
|---|---|---|
| `/` | Landing page | Everyone |
| `/signup`, `/login` | Create account, log in | Everyone |
| `/app` | Workspace: upload, documents, ask questions, history | Logged-in users |
| `/admin` | Admin dashboard: users and roles, documents, access grants | Admins only |

## Making your first admin
Public signup always creates an EMPLOYEE. Register an account, then in MySQL:
```sql
USE docquery_ai;
UPDATE app_users SET role='ADMIN' WHERE email='admin@docquery.local';
```
Log in again so the new role is loaded.

## Backend endpoints used
`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`,
`GET /api/documents`, `POST /api/documents/upload`, `DELETE /api/documents/{id}`,
`POST /api/chat/ask`, `GET /api/chat/history`,
`GET /api/admin/users`, `PUT /api/admin/users/{id}/role`, `GET /api/admin/documents`,
`POST` and `DELETE /api/admin/documents/{docId}/permissions/{userId}`.
