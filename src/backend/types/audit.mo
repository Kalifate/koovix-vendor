import Common "common";

module {
  public type AuditLog = {
    id : Common.AuditId;
    userId : Common.UserId;
    auditAction : Common.AuditAction;
    resourceType : Text;
    resourceId : Text;
    ipAddress : Text;
    timestamp : Common.Timestamp;
  };

  public type AuditLogInput = {
    userId : Common.UserId;
    auditAction : Common.AuditAction;
    resourceType : Text;
    resourceId : Text;
    ipAddress : Text;
  };
}
