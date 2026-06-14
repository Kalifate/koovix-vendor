import Common "common";

module {
  public type Notification = {
    id : Common.NotificationId;
    userId : Common.UserId;
    notificationType : Common.NotificationType;
    message : Text;
    read : Bool;
    createdAt : Common.Timestamp;
    deviceId : ?Common.DeviceId;
  };

  public type NotificationInput = {
    userId : Common.UserId;
    notificationType : Common.NotificationType;
    message : Text;
    deviceId : ?Common.DeviceId;
  };
}
