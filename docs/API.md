# SUSTAINOVATE Hackathon 2027 — API Contract (Draft)

> **Status:** Draft (`docs/api-contract`)  
> **Scope:** Initial contract template for Backend ↔ Frontend alignment. All participant registration fields marked **TBD** must be confirmed jointly before backend implementation begins on `feature/backend-core`.  
> **Note:** No authentication, payments, file uploads, team size limits, or email verification are defined in this contract. Only confirmed event details are included.

---

## 1. Base URL & CORS Configuration

All endpoints are served under the `/api` prefix and exchange JSON (`Content-Type: application/json`).

| Environment Variable | Example Placeholder | Purpose |
| --- | --- | --- |
| `API_BASE_URL` | `http://localhost:8080` | Backend server root URL (local placeholder; update per environment). |
| `FRONTEND_API_BASE_URL` | `http://localhost:8080/api` | Base URL consumed by the frontend client. |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Comma-separated list of frontend origins allowed via CORS. |

### Common Headers

```http
Accept: application/json
Content-Type: application/json
```

---

## 2. Confirmed Enum: Focus Areas

These are the **6 confirmed focus areas** for SUSTAINOVATE Hackathon 2027:

| Display Label | Suggested Wire Value (**TBD: confirm string vs slug**) |
| --- | --- |
| `Clean Energy` | `clean_energy` |
| `Sustainable Agriculture` | `sustainable_agriculture` |
| `Waste Management` | `waste_management` |
| `Water Conservation` | `water_conservation` |
| `Green Technology` | `green_technology` |
| `Climate Action` | `climate_action` |

```json
[
  "clean_energy",
  "sustainable_agriculture",
  "waste_management",
  "water_conservation",
  "green_technology",
  "climate_action"
]
```

> **Open Decision:** Confirm with the Frontend Lead whether `focus_area` should transmit the lowercase `snake_case` slugs above or the exact display labels (`"Clean Energy"`, etc.).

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

- `details` is an optional array of field-level validation issues (used primarily for `400` responses).

```json
{
  "field": "field_name",
  "issue": "Reason validation failed"
}
```

### Status Codes Used

| HTTP Status | Meaning | Typical `error.code` |
| --- | --- | --- |
| `200 OK` | Request succeeded (e.g. health check) | — |
| `201 Created` | Registration successfully created | — |
| `400 Bad Request` | Missing, malformed, or invalid request payload | `VALIDATION_ERROR` |
| `409 Conflict` | Duplicate registration conflict (uniqueness rule **TBD**) | `CONFLICT` |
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
    "timestamp": "2027-01-10T00:00:00Z"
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
- **Eligibility Context:** Undergraduate, Postgraduate and Research Scholars from CSJMU
- **Confirmed Registration Window:** Launch `10 January 2027` — Deadline `26 January 2027` *(window enforcement behavior **TBD**)*

#### Request Body (Draft — TBD Fields)

All participant fields below are **placeholders** to be confirmed with the Frontend Lead before finalizing the schema and validation rules.

| Field | Type | Required | Description / Notes |
| --- | --- | --- | --- |
| `full_name` | `string` | **TBD** | Placeholder for participant name field(s) |
| `email` | `string` | **TBD** | Placeholder for contact email |
| `phone` | `string` | **TBD** | Placeholder for contact number |
| `program_level` | `string` | **TBD** | Placeholder — confirm options matching eligibility (Undergraduate, Postgraduate, Research Scholar) |
| `department` | `string` | **TBD** | Placeholder for CSJMU department/branch |
| `roll_or_id_number` | `string` | **TBD** | Placeholder for institutional identifier (if collected) |
| `focus_area` | `string` (enum) | **TBD** | Must be one of the 6 confirmed focus areas in Section 2 |
| `idea_title` | `string` | **TBD** | Placeholder — confirm whether collected at registration |
| `idea_summary` | `string` | **TBD** | Placeholder — confirm whether collected at registration |
| `additional_fields` | `object` | **TBD** | Placeholder for any extra agreed form fields (e.g. participant grouping fields, if applicable) |

```json
{
  "full_name": "TBD",
  "email": "TBD",
  "phone": "TBD",
  "program_level": "TBD",
  "department": "TBD",
  "roll_or_id_number": "TBD",
  "focus_area": "clean_energy",
  "idea_title": "TBD",
  "idea_summary": "TBD"
}
```

#### Response — `201 Created`

```json
{
  "success": true,
  "message": "Registration received successfully.",
  "data": {
    "id": "reg_placeholder_id",
    "focus_area": "clean_energy",
    "created_at": "2027-01-12T10:30:00Z"
  }
}
```

> **Note:** Exact fields echoed in `data` (e.g. reference code format, which submitted fields to return) are **TBD**.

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
        "issue": "Must be one of the 6 confirmed focus areas."
      },
      {
        "field": "TBD_field",
        "issue": "This field is required."
      }
    ]
  }
}
```

#### Response — `409 Conflict`

```json
{
  "success": false,
  "error": {
    "code": "CONFLICT",
    "message": "A registration matching the unique identifier already exists.",
    "details": [
      {
        "field": "TBD_unique_field",
        "issue": "Duplicate value is not allowed."
      }
    ]
  }
}
```

> **Open Decision:** Confirm which field(s), if any, should trigger a `409 Conflict` duplicate check.

#### Response — `500 Internal Server Error`

```json
{
  "success": false,
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "An unexpected error occurred while processing the registration.",
    "details": []
  }
}
```

---

## 5. Checklist to Confirm Before `feature/backend-core`

- [ ] Exact list of required vs optional fields for `POST /api/registrations`
- [ ] Field naming convention (`snake_case` vs `camelCase`) across JSON payloads
- [ ] Wire values for `focus_area` (lowercase slugs vs display labels)
- [ ] Which field(s) enforce uniqueness (`409 Conflict`)
- [ ] Whether the backend enforces the registration deadline (`26 January 2027`) and timezone (e.g. IST `UTC+05:30`)
- [ ] Whether any extra read endpoints are needed later for the website
