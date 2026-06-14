import Common "common";

module {
  public type Device = {
    id : Common.DeviceId;
    serialNumber : Text;
    vendorId : Common.UserId;
    status : Common.DeviceStatus;
    activatedAt : ?Common.Timestamp;
    lockedAt : ?Common.Timestamp;
    healthStatus : Common.HealthStatus;
    lastSyncAt : ?Common.Timestamp;
  };

  public type DeviceInput = {
    serialNumber : Text;
    vendorId : Common.UserId;
  };

  public type DeviceUpdate = {
    serialNumber : ?Text;
    vendorId : ?Common.UserId;
    status : ?Common.DeviceStatus;
    activatedAt : ?Common.Timestamp;
    lockedAt : ?Common.Timestamp;
    healthStatus : ?Common.HealthStatus;
    lastSyncAt : ?Common.Timestamp;
  };
}
