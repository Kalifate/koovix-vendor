import Common "common";

module {
  public type LeaseContract = {
    id : Common.ContractId;
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    devicePrice : Nat;
    totalPaid : Nat;
    outstandingBalance : Nat;
    nextPaymentDate : Common.Timestamp;
    contractDuration : Nat;
    paymentSchedule : Common.PaymentSchedule;
    startDate : Common.Timestamp;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type LeaseContractInput = {
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    devicePrice : Nat;
    contractDuration : Nat;
    paymentSchedule : Common.PaymentSchedule;
    startDate : Common.Timestamp;
  };

  public type LeaseContractUpdate = {
    devicePrice : ?Nat;
    totalPaid : ?Nat;
    outstandingBalance : ?Nat;
    nextPaymentDate : ?Common.Timestamp;
    contractDuration : ?Nat;
    paymentSchedule : ?Common.PaymentSchedule;
    startDate : ?Common.Timestamp;
  };
}
