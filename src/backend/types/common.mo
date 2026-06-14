module {
  public type UserId = Nat;
  public type Timestamp = Nat;
  public type DeviceId = Nat;
  public type PaymentId = Nat;
  public type ContractId = Nat;
  public type AccountId = Nat;
  public type InventoryId = Nat;
  public type NotificationId = Nat;
  public type TicketId = Nat;
  public type AuditId = Nat;
  public type ReadingId = Nat;

  public type Role = { #Vendor; #FieldAgent; #Admin };
  public type KycStatus = { #pending; #verified; #rejected };
  public type BusinessType = { #fish; #meat; #fruit; #vegetable; #iceCream; #beverage };
  public type DeviceStatus = { #connected; #offline; #cooling; #idle; #charging };
  public type HealthStatus = { #ok; #warning; #critical };
  public type PaymentStatus = { #pending; #success; #failed };
  public type PaymentMethod = { #paystack; #flutterwave; #bank; #ussd; #mobileMoney };
  public type PaymentSchedule = { #daily; #weekly; #monthly };
  public type ChargingSource = { #solar; #pedal; #grid };
  public type CompressorStatus = { #on; #off };
  public type BatteryHealth = { #good; #fair; #poor };
  public type NotificationType = { #highTemp; #lowBattery; #paymentDue; #paymentOverdue; #subscriptionExpiry; #deviceFault; #maintenanceReminder; #solarIssue; #compressorIssue };
  public type TicketStatus = { #open; #inProgress; #resolved; #closed };
  public type Priority = { #low; #medium; #high; #critical };
  public type AuditAction = { #login; #create; #update; #delete; #suspend; #verify; #activate; #lock; #unlock };
  public type ProductType = { #fish; #meat; #fruit; #vegetable; #iceCream };
  public type PaymentModel = { #outright; #installment; #subscription }

  public type Result<T, E> = { #ok : T; #err : E };
}
