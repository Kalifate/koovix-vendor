import Common "common";

module {
  public type PAYGAccount = {
    id : Common.AccountId;
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    creditBalance : Nat;
    remainingDays : Nat;
    dailyRate : Nat;
    autoRenew : Bool;
    lastRechargeAt : ?Common.Timestamp;
    nextRenewalDate : Common.Timestamp;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type PAYGInput = {
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    dailyRate : Nat;
    autoRenew : Bool;
    nextRenewalDate : Common.Timestamp;
  };

  public type PAYGUpdate = {
    creditBalance : ?Nat;
    remainingDays : ?Nat;
    dailyRate : ?Nat;
    autoRenew : ?Bool;
    lastRechargeAt : ?Common.Timestamp;
    nextRenewalDate : ?Common.Timestamp;
  };
}
