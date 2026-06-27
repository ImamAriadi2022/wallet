# VPS Authentication Validation v1

## Test Results

### Register
- **Endpoint:** `POST /api/auth/register`
- **Payload:** `{"email":"test@nexai.app","username":"testuser","password":"Test1234!"}`
- **Result:** ✅ 200 — User registered, ID returned

### Login
- **Endpoint:** `POST /api/auth/login`
- **Payload:** `{"usernameOrEmail":"test@nexai.app","password":"Test1234!"}`
- **Result:** ✅ 200 — Access token + Refresh token returned
- **Roles:** `["USER"]`
- **JWT Algorithm:** HS256

### Profile
- **Endpoint:** `GET /api/auth/me`
- **Header:** `Authorization: Bearer <token>`
- **Result:** ✅ 200 — User data returned (id, email, username, roles, status)

### Refresh Token
- **Endpoint:** `POST /api/auth/refresh`
- **Payload:** `{"refreshToken":"<token>"}`
- **Result:** ✅ 200 — New access token + refresh token returned (rotation)

## Summary

| Feature | Status |
|---------|--------|
| User Registration | ✅ PASS |
| User Login | ✅ PASS |
| Profile Retrieval | ✅ PASS |
| Token Refresh | ✅ PASS |
| JWT Token | ✅ PASS |
