# SUSTAINOVATE Hackathon 2027 — API Contract

> **Status:** Audited against backend implementation (`feature/backend-docs-tests`)  
> **Scope:** Official contract between Backend and Frontend for SUSTAINOVATE Hackathon 2027.  
> **Note:** No authentication, payments, file uploads, team size limits, or email verification are part of this contract.

---

## 1. Base URL & CORS Configuration

All endpoints are served under the `/api` prefix and exchange JSON (`Content-Type: application/json`).

| Environment Variable | Example Placeholder | Purpose |
| --- | --- | --- |
| `API_BASE_URL` | `http://localhost:8080` | Backend server root URL (local placeholder; update per environment). |
| `FRONTEND_API_BASE_URL` | `http://localhost:8080/api` | Base URL consumed by the frontend client. |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Comma-separated list of frontend origins allowed via CORS. |
| `DATABASE_URL` | `file:./data/sustainovate.db` | Database connection URL (SQLite for local dev; PostgreSQL-ready for deployment). |

### Common Headers

```http
Accept: application/json
Content-Type: application/json
```

---

## 2. Confirmed Enums

### 2.1 Focus Areas (`focus_area`)

Exact display labels are transmitted as JSON strings:

```json
[
  "Clean Energy",
  "Sustainable Agriculture",
  "Waste Management",
  "Water Conservation",
  "Green Technology",
  "Climate Action"
]
```

### 2.2 Eligibility Program Levels (`program_level`)

Matches the confirmed eligibility (Undergraduate, Postgraduate and Research Scholars from CSJMU):

```json
[
  "Undergraduate",
  "Postgraduate",
  "Research Scholar"
]
```

---

## 3. Standard Response Formats

### Success Response Envelope

```json
{
  "success": true,
  "message": "Human-readable summary",
  "data": {}
}
```

### Error Response Envelope

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error summary",
    "details": []
  }
}
```

- `details` is an array of field-level validation or conflict issues (empty array when not applicable).

```json
{
  "field": "field_name",
  "issue": "Reason validation or uniqueness check failed"
}
```

### Status Codes Used

| HTTP Status | Meaning | Typical `error.code` |
| --- | --- | --- |
| `200 OK` | Request succeeded (e.g. health check) | — |
| `201 Created` | Registration successfully created | — |
| `400 Bad Request` | Missing, malformed, or invalid request payload | `VALIDATION_ERROR` |
| `403 Forbidden` | Registration deadline (`2027-01-26T23:59:59+05:30`) has passed | `REGISTRATION_CLOSED` |
| `404 Not Found` | Route does not exist | `NOT_FOUND` |
| `409 Conflict` | Duplicate `email` or `roll_number` already registered | `CONFLICT` |
| `500 Internal Server Error` | Unexpected server or database failure | `INTERNAL_ERROR` |

---

## 4. Endpoints

### 4.1 Health Check

Verify that the backend API is running and reachable.

- **Method:** `GET`
- **Path:** `/api/health`

#### Response — `200 OK`

```json
{
  "success": true,
  "message": "Service is healthy",
  "data": {
    "status": "ok",
    "service": "sustainovate-2027-api",
    "timestamp": "2027-01-10T00:00:00.000Z"
  }
}
```

#### Response — `500 Internal Server Error`

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred.",
    "details": []
  }
}
```

---

### 4.2 Create Registration

Submit a free registration for SUSTAINOVATE Hackathon 2027.

- **Method:** `POST`
- **Path:** `/api/registrations`
- **Registration Cost:** Free
- **Eligibility:** Undergraduate, Postgraduate and Research Scholars from CSJMU
- **Confirmed Registration Deadline:** `26 January 2027` — enforced at **`2027-01-26T23:59:59+05:30` (IST)**
- **Uniqueness Rule:** Both `email` and `roll_number` must be unique (case-insensitive). Duplicate values return `409 Conflict`.

#### Request Body

| Field | Type | Required | Validation / Notes |
| --- | --- | --- | --- |
| `full_name` | `string` | **Yes** | Trimmed; non-empty (`2`–`120` chars) |
| `email` | `string` | **Yes** | Trimmed & lowercased; valid email; **unique** (`409` on duplicate) |
| `phone` | `string` | **Yes** | Trimmed; optional leading `+` followed by `7`–`20` chars (`digits`, spaces, or `-`) |
| `program_level` | `string` (enum) | **Yes** | One of: `"Undergraduate"`, `"Postgraduate"`, `"Research Scholar"` |
| `department` | `string` | **Yes** | Trimmed; non-empty (`2`–`120` chars) |
| `roll_number` | `string` | **Yes** | Trimmed; non-empty (`2`–`50` chars); **unique** case-insensitively (`409` on duplicate) |
| `focus_area` | `string` (enum) | **Yes** | Exact display label from Section 2.1 |
| `idea_title` | `string` | No | Optional; trimmed; max `200` chars |
| `idea_summary` | `string` | No | Optional; trimmed; max `2000` chars |

Unknown fields are rejected with `400 Bad Request` (`VALIDATION_ERROR`).

```json
{
  "full_name": "Aarav Sharma",
  "email": "aarav.sharma@csjmu.ac.in",
  "phone": "+91 9876543210",
  "program_level": "Undergraduate",
  "department": "Computer Science and Engineering",
  "roll_number": "CSJMU-2027-001",
  "focus_area": "Clean Energy",
  "idea_title": "Solar Microgrid Monitor",
  "idea_summary": "Lightweight telemetry concept for rural solar microgrids."
}
```

#### Response — `201 Created`

```json
{
  "success": true,
  "message": "Registration received successfully.",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "full_name": "Aarav Sharma",
    "email": "aarav.sharma@csjmu.ac.in",
    "phone": "+91 9876543210",
    "program_level": "Undergraduate",
    "department": "Computer Science and Engineering",
    "roll_number": "CSJMU-2027-001",
    "focus_area": "Clean Energy",
    "idea_title": "Solar Microgrid Monitor",
    "idea_summary": "Lightweight telemetry concept for rural solar microgrids.",
    "created_at": "2027-01-12T10:30:00.000Z"
  }
}
```

> `idea_title` and `idea_summary` are returned as `null` when omitted or sent as empty/whitespace-only strings.
>
> **Validation order:** Request body parsing and Zod schema validation run before the deadline check. After `2027-01-26T23:59:59+05:30`, invalid payloads return `400 VALIDATION_ERROR` while valid payloads return `403 REGISTRATION_CLOSED`.

#### Response — `400 Bad Request`

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      {
        "field": "focus_area",
        "issue": "Must be one of: Clean Energy, Sustainable Agriculture, Waste Management, Water Conservation, Green Technology, Climate Action."
      }
    ]
  }
}
```

For malformed JSON request bodies (with `Content-Type: application/json`), Fastify returns `400` through the centralized error handler with `error.code: "VALIDATION_ERROR"`, Fastify's JSON parse message, and `details: []`.

#### Response — `403 Forbidden` (Past Registration Deadline)

```json
{
  "success": false,
  "error": {
    "code": "REGISTRATION_CLOSED",
    "message": "Registration closed on 26 January 2027 (23:59:59 IST).",
    "details": []
  }
}
```

#### Response — `409 Conflict` (Duplicate `email` or `roll_number`)

```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "A registration with this email or roll number already exists.",
    "details": [
      {
        "field": "email",
        "issue": "A registration with this email already exists."
      }
    ]
  }
}
```

#### Response — `500 Internal Server Error`

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred.",
    "details": []
  }
}
```
