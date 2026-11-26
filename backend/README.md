# DocQuery AI – Backend (Spring Boot)

Backend starter for Team 13's Secure Company Knowledge Assistant. It provides JWT authentication, employee/admin roles, PDF/DOCX/TXT upload and extraction, document-level permissions, retrieval-based Q&A with source excerpts, chat history, and admin endpoints.

## Requirements
- Java 17+
- Maven 3.9+
- Docker Desktop (recommended) OR local MySQL 8+
- Optional OpenAI API key for AI-synthesized answers

## 1. Start MySQL
From this folder:
```bash
docker compose up -d
```
If you use a local MySQL server instead, create database `docquery_ai` and update DB settings in `src/main/resources/application.properties` or environment variables.

Default local database credentials are root / root. Change them for your machine.

## 2. Start backend
```bash
mvn spring-boot:run
```
Backend URL: http://localhost:8080

The first run downloads Maven dependencies and creates tables automatically (`ddl-auto=update`).

## 3. Create an account and promote an admin
Register the first account:
```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{"fullName":"Project Admin","email":"admin@docquery.local","password":"ChangeMe123"}
```
For the demo, promote that account to ADMIN directly in MySQL:
```sql
USE docquery_ai;
UPDATE app_users SET role='ADMIN' WHERE email='admin@docquery.local';
```
Log in again to receive a token with the ADMIN role. Public signup always creates EMPLOYEE accounts.

## 4. API quick test
Login:
```http
POST /api/auth/login
{"email":"admin@docquery.local","password":"ChangeMe123"}
```
Copy `token` from response. For protected endpoints add:
`Authorization: Bearer YOUR_TOKEN`

Upload a PDF/DOCX/TXT using multipart form-data, key `file`:
`POST /api/documents/upload`

List accessible documents:
`GET /api/documents`

Ask a question:
```http
POST /api/chat/ask
{"question":"What is the leave policy?"}
```
History:
`GET /api/chat/history`

Admin endpoints (ADMIN token only):
- `GET /api/admin/users`
- `PUT /api/admin/users/{userId}/role` body `{"role":"ADMIN"}` or `{"role":"EMPLOYEE"}`
- `GET /api/admin/documents`
- `POST /api/admin/documents/{documentId}/permissions/{userId}`
- `DELETE /api/admin/documents/{documentId}/permissions/{userId}`

## Frontend connection
The Vite frontend should call `http://localhost:8080` and send the bearer token on protected requests. Enable the frontend API base URL as `http://localhost:8080`. CORS currently allows `http://localhost:5173` and `http://127.0.0.1:5173`.

Frontend API mapping:
- Signup: `POST /api/auth/register`
- Login: `POST /api/auth/login` (save response.token)
- Current user: `GET /api/auth/me`
- Upload: `POST /api/documents/upload` (multipart field `file`)
- Document list: `GET /api/documents`
- Ask: `POST /api/chat/ask` body `{ "question": "..." }`
- History: `GET /api/chat/history`

## How the system works
1. User signs up. The password is hashed with BCrypt; the raw password is never stored.
2. User logs in. The backend checks the password and returns a signed JWT.
3. The frontend sends that JWT in the Authorization header for protected API calls.
4. On upload, the backend validates the extension, stores the file in `./uploads`, and Apache Tika extracts its text. Metadata and extracted text are stored in MySQL.
5. The Q&A service filters documents to only those owned by the user, explicitly shared with the user, or visible to an ADMIN.
6. It searches the permitted text for terms from the question and returns matching excerpts as source references. If `OPENAI_API_KEY` is configured, the retrieved excerpts are sent to the configured OpenAI model to draft an answer grounded in those excerpts. Without a key, the backend returns retrieval-only excerpts.
7. Questions and answers are saved in chat history.
8. Admin endpoints allow role changes and document access grants/revocations.

## Important notes
- This is a functional local-development MVP, not a production-certified deployment. Before real company use, add malware scanning, stronger file/content limits, audit logging, rate limiting, refresh-token/logout strategy, robust chunk/vector search, backups, HTTPS, secret management, and security review.
- The retrieval implementation is keyword-based (not vector embeddings). It is suitable for demonstrating the full workflow, but should be upgraded for semantic search for a production RAG system.
- The admin bootstrap SQL is for local demo setup only. Never expose database credentials or admin bootstrap procedures publicly.
- Files are stored locally in `./uploads`; configure durable private object storage for deployment.
