ALTER TABLE AuditLog ADD COLUMN severity VARCHAR(20) NOT NULL DEFAULT 'LOW';
ALTER TABLE AuditLog ADD COLUMN requestId VARCHAR(255) NULL;
CREATE INDEX idx_audit_log_severity ON AuditLog(severity);
CREATE INDEX idx_audit_log_requestId ON AuditLog(requestId);
