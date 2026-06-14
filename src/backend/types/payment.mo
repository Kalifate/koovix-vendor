import Common "common";

module {
  public type Payment = {
    id : Common.PaymentId;
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    amount : Nat;
    currency : Text;
    status : Common.PaymentStatus;
    method : Common.PaymentMethod;
    reference : Text;
    invoiceUrl : Text;
    receiptUrl : Text;
    dueDate : Common.Timestamp;
    paidAt : ?Common.Timestamp;
    createdAt : Common.Timestamp;
  };

  public type PaymentInput = {
    vendorId : Common.UserId;
    deviceId : Common.DeviceId;
    amount : Nat;
    currency : Text;
    method : Common.PaymentMethod;
    reference : Text;
    invoiceUrl : Text;
    receiptUrl : Text;
    dueDate : Common.Timestamp;
  };

  public type PaymentUpdate = {
    amount : ?Nat;
    currency : ?Text;
    status : ?Common.PaymentStatus;
    method : ?Common.PaymentMethod;
    reference : ?Text;
    invoiceUrl : ?Text;
    receiptUrl : ?Text;
    dueDate : ?Common.Timestamp;
    paidAt : ?Common.Timestamp;
  };
}
