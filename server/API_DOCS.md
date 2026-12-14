# Learnova AI Backend REST API Documentation

Base URL (local dev): `http://localhost:5000/api`

All authenticated routes require:

```http
Authorization: Bearer <jwt_token>
```

Standard response envelope:

```json
{
  "success": true,
  "source": "api",
  "data": {}
}
```

Standard error envelope:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description"
  }
}
```

---

## 1. Health Check

### `GET /api/health`
- **Auth:** Public
- **200 OK:** `{ success: true, service: "learnova-api", database: "mongodb" | "memory", timestamp }`

---

## 2. Authentication (`/api/auth`)

### `POST /api/auth/register` (alias: `POST /api/auth/signup`)
- **Auth:** Public
- **Body:** `{ fullName, email, password (min 8 chars + letter + number), gradeOrProgram, targetExam? }`
- **201 Created:** `{ user, token, isDemoMode: false }`
- **409 Conflict:** Duplicate email

### `POST /api/auth/login`
- **Auth:** Public
- **Body:** `{ email, password, rememberMe? }`
- **200 OK:** `{ user, token, isDemoMode }`
- **401 Unauthorized:** Invalid email or password

### `POST /api/auth/demo`
- **Auth:** Public
- **Description:** Issues a signed JWT for the seeded demo student (`aarav.mehta@learnova.edu`).
- **200 OK:** `{ user, token, isDemoMode: true }`

### `GET /api/auth/me`
- **Auth:** Bearer JWT required
- **200 OK:** Current authenticated `User` object (without `passwordHash`).

### `POST /api/auth/logout`
- **Auth:** Bearer JWT required
- **200 OK:** `{ loggedOut: true }`

---

## 3. User Profile (`/api/users`)

### `GET /api/users/profile`
- **Auth:** Bearer JWT required
- **200 OK:** Current student profile.

### `PATCH /api/users/profile`
- **Auth:** Bearer JWT required
- **Body (at least 1 field):** `{ fullName?, gradeOrProgram?, targetExam?, dailyGoalMinutes? (10..720) }`
- **200 OK:** Updated `User` profile.

---

## 4. AI Doubt Solver (`/api/doubts`)

### `GET /api/doubts`
- **Auth:** Bearer JWT required
- **200 OK:** Array of `DoubtThread` owned by the authenticated student.

### `POST /api/doubts`
- **Auth:** Bearer JWT required
- **Body:** `{ subject, question, attachment?, autoDetectSubject? }`
- **201 Created:** `{ thread, studentMessage, assistantMessage }`

### `POST /api/doubts/:threadId/messages`
- **Auth:** Bearer JWT required (owner only; `403` otherwise)
- **Body:** `{ question, subject?, attachment?, autoDetectSubject? }`
- **201 Created:** `{ thread, studentMessage, assistantMessage }`

### `DELETE /api/doubts/:threadId`
- **Auth:** Bearer JWT required (owner only; `403` otherwise)
- **200 OK:** `{ deleted: true, threadId }`

---

## 5. Smart Notes (`/api/notes`)

### `GET /api/notes`
- **Auth:** Bearer JWT required
- **Query Params:** `subject?`, `search?`, `starred=true?`
- **200 OK:** Filtered array of `SmartNote`.

### `POST /api/notes/generate`
- **Auth:** Bearer JWT required
- **Body:** `{ title, subject, format ("structured"|"cornell"|"flashcards"|"cheat-sheet"), sourceText, focusLevel ("concise"|"balanced"|"deep-dive") }`
- **201 Created:** Generated `SmartNote`.

### `PATCH /api/notes/:noteId`
- **Auth:** Bearer JWT required (owner only)
- **Body:** `{ title?, isStarred?, summary? }`
- **200 OK:** Updated `SmartNote`.

### `DELETE /api/notes/:noteId`
- **Auth:** Bearer JWT required (owner only)
- **200 OK:** `{ deleted: true, noteId }`

---

## 6. Quizzes (`/api/quizzes`)

### `GET /api/quizzes/sample`
- **Auth:** Bearer JWT required
- **200 OK:** Starter diagnostic `QuizSession`.

### `POST /api/quizzes/generate`
- **Auth:** Bearer JWT required
- **Body:** `{ subject, topic, difficulty ("foundation"|"intermediate"|"exam-ready"), questionCount (1..6) }`
- **201 Created:** Generated `QuizSession` with unique questions.

### `POST /api/quizzes/:quizId/submit`
- **Auth:** Bearer JWT required
- **Body:** `{ answers: Record<questionId, optionIndex>, timeSpentSeconds }`
- **201 Created:** `{ attempt, breakdown, xpEarned }` (graded server-side).

### `GET /api/quizzes/attempts`
- **Auth:** Bearer JWT required
- **200 OK:** Array of `QuizAttempt`.

---

## 7. Progress Tracking (`/api/progress`)

### `GET /api/progress/summary`
- **Auth:** Bearer JWT required
- **200 OK:** `ProgressSummary` (`overallMastery`, `weeklyStudyHours`, `averageQuizAccuracy`, `subjectProgress`, `weeklyActivity`, `milestones`, `recentAttempts`).

### `GET /api/progress/activities`
- **Auth:** Bearer JWT required
- **200 OK:** Array of `ActivityItem`.

### `POST /api/progress/study-log`
- **Auth:** Bearer JWT required
- **Body:** `{ subject, minutes (1..600) }`
- **201 Created:** Updated `ProgressSummary`.

