# NEXAI Authentication & Security Design Specification v1.0

This document describes the design specifications, security decisions, and structural layouts for the authentication and authorization layer in NEXAI OS.

---

## 1. Entity Diagram

```mermaid
erDiagram
    User ||--o{ Session : "has_active"
    User ||--o{ RefreshToken : "owns"
    User ||--o{ TrustedDevice : "trusts"
    User }o--o{ Role : "assigned"
    Role }o--o{ Permission : "grants"

    User {
        string id PK
        string email UK
        string username UK
        string passwordHash
        string status
        string pinHash
        boolean biometricEnabled
        string webauthnCredentialId
        string webauthnPublicKey
    }

    Session {
        string id PK
        string userId FK
        string deviceName
        string ipAddress
        string userAgent
        datetime expiresAt
        boolean isActive
    }

    RefreshToken {
        string id PK
        string tokenHash UK
        string userId FK
        datetime expiresAt
        datetime revokedAt
    }

    TrustedDevice {
        string id PK
        string userId FK
        string deviceFingerprint UK
        string deviceName
        boolean isTrusted
    }

    Role {
        string id PK
        string name UK
        string description
    }

    Permission {
        string id PK
        string name UK
        string description
    }
```

---

## 2. JWT Architecture

Authentication utilizes short-lived **Access Tokens** and long-lived **Refresh Tokens**.

- **Access Token**:
  - Expires in: `15 minutes`.
  - Stored: Client-side (memory/cookies).
  - Payload: Contains `userId`, `email`, roles list, and permissions list. This allows stateless authorization check without querying DB.
- **Refresh Token**:
  - Expires in: `30 days`.
  - Stored: Client-side (storage/secure cookies) and Hashed in the database.
  - Hashing: SHA-256 is used for database indexing. The raw token is sent to the client.

---

## 3. Flows

### Authentication Flow (Login)
1. User submits email/username + password.
2. Server validates password against `User.passwordHash` using bcrypt.
3. If matches, server registers a new `Session` record containing IP, user agent, and device name.
4. Server generates Access Token (JWT signed) and Refresh Token (random bytes, hashed in DB).
5. Tokens are returned to client.

### Session Flow
1. Active session represents an active login.
2. User can list active sessions via `GET /api/profile/sessions`.
3. User can revoke any session by ID via `DELETE /api/profile/sessions/:id` (logs out that device).

### Refresh Token Flow (Rotation)
1. Client sends old raw Refresh Token to `/api/auth/refresh`.
2. Server hashes the token, checks `RefreshToken` database for validity.
3. Server invalidates the old Refresh Token immediately (`revokedAt = now`).
4. Server generates a new Access Token and a new Refresh Token (token rotation).
5. Server stores the new Refresh Token hash and returns new tokens to the client.

### Trusted Device Flow
1. When user logs in with `rememberDevice = true`, the client sends `deviceFingerprint` (unique client-side UUID).
2. Server creates a `TrustedDevice` record linked to the user.
3. This record is utilized to authorize PIN/biometric setups on recognized devices.

---

## 4. Role & Permission Architecture (RBAC)

RBAC controls access to operations based on system roles and permissions.

### Roles
- **ADMIN**: Access to administration features and statistics.
- **USER**: Standard client workspace capabilities.

### Permissions
- `VIEW_ADMIN`: Access to admin center.
- `MANAGE_USERS`: Read/edit user properties.
- `MANAGE_FEATURE_FLAGS`: System configuration changes.
- `MANAGE_TESTIMONIALS`: Modifying and approving testimonial proofs.
- `MANAGE_FEEDBACK`: Viewing survey campaign submissions.

---

## 5. Security Decisions
- **No plaintext storage**: Passwords and PINs are hashed using bcrypt. Tokens (Refresh/Reset) are hashed using SHA-256.
- **Token Rotation**: Rotation of refresh tokens prevents replay attacks.
- **Mock Responses**: Forgot password returns a generic success message even if the email does not exist, protecting user privacy.

---

## 6. Known Limitations
- Biometric authentication uses WebAuthn credentials field placeholders; full registration challenge logic is deferred to client-side WebAuthn integrations.
- Email is currently logged to stdout instead of sending actual SMTP messages.
