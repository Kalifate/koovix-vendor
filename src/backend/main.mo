import Array "mo:core/Array";
import EmailClient "mo:caffeineai-email/emailClient";
import MixinViews "mo:caffeineai-data-viewer/MixinViews";
import Text "mo:core/Text";
import Time "mo:core/Time";
import _Debug "mo:core/Debug";
import Nat "mo:core/Nat";

actor {
  var nextId : Nat;
  var vendors : [(Nat, Text)];
  var devices : [(Nat, Text)];
  var iotReadings : [(Nat, Text)];
  var payments : [(Nat, Text)];
  var leaseContracts : [(Nat, Text)];
  var paygAccounts : [(Nat, Text)];
  var inventoryItems : [(Nat, Text)];
  var notifications : [(Nat, Text)];
  var supportTickets : [(Nat, Text)];
  var auditLogs : [(Nat, Text)];

  system func postupgrade() {
    if (nextId == 0) { nextId := 1 };
  };

  include MixinViews();

  // Helpers
  func findById(arr : [(Nat, Text)], id : Nat) : ?Text {
    switch (arr.find<(Nat, Text)>(func((k, _)) { k == id })) {
      case (?(_, v)) { ?v };
      case null { null };
    };
  };

  func updateById(arr : [(Nat, Text)], id : Nat, value : Text) : [(Nat, Text)] {
    arr.map<(Nat, Text), (Nat, Text)>(
      func((k, v)) { if (k == id) { (k, value) } else { (k, v) } },
    );
  };

  func removeById(arr : [(Nat, Text)], id : Nat) : [(Nat, Text)] {
    arr.filter<(Nat, Text)>(func((k, _)) { k != id });
  };

  func filterByVendor(arr : [(Nat, Text)], vendorId : Nat) : [Text] {
    let prefix = "\"vendorId\":" # vendorId.toText();
    let matched = arr.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  func filterByUserId(arr : [(Nat, Text)], userId : Nat) : [Text] {
    let prefix = "\"userId\":" # userId.toText();
    let matched = arr.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  func filterByDeviceId(arr : [(Nat, Text)], deviceId : Nat) : [Text] {
    let prefix = "\"deviceId\":" # deviceId.toText();
    let matched = arr.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  func append(arr : [(Nat, Text)], id : Nat, value : Text) : [(Nat, Text)] {
    arr.concat<(Nat, Text)>([(id, value)]);
  };

  func now() : Nat {
    Time.now().toNat();
  };

  // Vendors
  public func createVendor(data : Text, paymentModel : ?Text) : async Nat {
    let id = nextId;
    nextId += 1;
    let modelPart = switch (paymentModel) {
      case (?m) { ",\"paymentModel\":\"" # m # "\"" };
      case null { ",\"paymentModel\":null" };
    };
    vendors := append(vendors, id, data # modelPart);
    id;
  };

  public query func getVendor(id : Nat) : async ?Text {
    findById(vendors, id);
  };

  public func updateVendor(id : Nat, data : Text, paymentModel : ?Text) : async Bool {
    switch (findById(vendors, id)) {
      case (?_) {
        let modelPart = switch (paymentModel) {
          case (?m) { ",\"paymentModel\":\"" # m # "\"" };
          case null { ",\"paymentModel\":null" };
        };
        vendors := updateById(vendors, id, data # modelPart);
        true;
      };
      case null { false };
    };
  };

  public func suspendVendor(id : Nat) : async Bool {
    switch (findById(vendors, id)) {
      case (?v) {
        let suspended = v # ",\"suspendedAt\":" # now().toText();
        vendors := updateById(vendors, id, suspended);
        true;
      };
      case null { false };
    };
  };

  public func verifyKyc(id : Nat, status : Text) : async Bool {
    switch (findById(vendors, id)) {
      case (?v) {
        let updated = v # ",\"kycStatus\":\"" # status # "\"";
        vendors := updateById(vendors, id, updated);
        true;
      };
      case null { false };
    };
  };

  public query func listVendors() : async [Text] {
    vendors.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  // Devices
  public func createDevice(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    devices := append(devices, id, data);
    id;
  };

  public query func getDevice(id : Nat) : async ?Text {
    findById(devices, id);
  };

  public func updateDevice(id : Nat, data : Text) : async Bool {
    switch (findById(devices, id)) {
      case (?_) {
        devices := updateById(devices, id, data);
        true;
      };
      case null { false };
    };
  };

  public func activateDevice(id : Nat) : async Bool {
    switch (findById(devices, id)) {
      case (?d) {
        let updated = d # ",\"status\":\"activated\",\"activatedAt\":" # now().toText();
        devices := updateById(devices, id, updated);
        true;
      };
      case null { false };
    };
  };

  public func lockDevice(id : Nat) : async Bool {
    switch (findById(devices, id)) {
      case (?d) {
        let updated = d # ",\"lockedAt\":" # now().toText();
        devices := updateById(devices, id, updated);
        true;
      };
      case null { false };
    };
  };

  public func unlockDevice(id : Nat) : async Bool {
    switch (findById(devices, id)) {
      case (?d) {
        let updated = d # ",\"lockedAt\":null";
        devices := updateById(devices, id, updated);
        true;
      };
      case null { false };
    };
  };

  public query func listDevices() : async [Text] {
    devices.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  // IoT
  public func addIoTReading(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    iotReadings := append(iotReadings, id, data);
    id;
  };

  public query func getLatestReading(deviceId : Nat) : async ?Text {
    let deviceReadings = filterByDeviceId(iotReadings, deviceId);
    if (deviceReadings.size() == 0) {
      return null;
    };
    ?deviceReadings[deviceReadings.size() - 1];
  };

  public query func getMockReading(deviceId : Nat) : async Text {
    let ts = now();
    "{\"deviceId\":" # deviceId.toText() # ",\"timestamp\":" # ts.toText() # ",\"internalTemp\":5.2,\"externalTemp\":28.5,\"coolingEfficiency\":87.3,\"compressorStatus\":\"on\",\"batteryPercent\":72,\"chargingSource\":\"solar\",\"runtimeHours\":4.5,\"batteryHealth\":\"good\",\"solarInputW\":125.0,\"dailySolarKwh\":1.4,\"monthlySolarKwh\":42.0,\"dailyPedalWh\":320.0,\"weeklyPedalWh\":2100.0,\"monthlyPedalWh\":8500.0}";
  };

  // Payments
  public func createPayment(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    payments := append(payments, id, data);
    id;
  };

  public func updatePaymentStatus(id : Nat, status : Text) : async Bool {
    switch (findById(payments, id)) {
      case (?p) {
        let updated = p # ",\"status\":\"" # status # "\"";
        payments := updateById(payments, id, updated);
        true;
      };
      case null { false };
    };
  };

  public query func listPayments(vendorId : Nat) : async [Text] {
    filterByVendor(payments, vendorId);
  };

  // Lease
  public func createLeaseContract(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    leaseContracts := append(leaseContracts, id, data);
    id;
  };

  public func updateLeaseContract(id : Nat, data : Text) : async Bool {
    switch (findById(leaseContracts, id)) {
      case (?_) {
        leaseContracts := updateById(leaseContracts, id, data);
        true;
      };
      case null { false };
    };
  };

  public query func getLeaseContract(vendorId : Nat) : async ?Text {
    let matches = filterByVendor(leaseContracts, vendorId);
    if (matches.size() == 0) {
      return null;
    };
    ?matches[0];
  };

  // PAYG
  public func createPAYGAccount(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    paygAccounts := append(paygAccounts, id, data);
    id;
  };

  public func updatePAYGAccount(id : Nat, data : Text) : async Bool {
    switch (findById(paygAccounts, id)) {
      case (?_) {
        paygAccounts := updateById(paygAccounts, id, data);
        true;
      };
      case null { false };
    };
  };

  public func rechargeCredit(id : Nat, amount : Nat) : async Bool {
    switch (findById(paygAccounts, id)) {
      case (?a) {
        let updated = a # ",\"creditBalance\":" # amount.toText() # ",\"lastRechargeAt\":" # now().toText();
        paygAccounts := updateById(paygAccounts, id, updated);
        true;
      };
      case null { false };
    };
  };

  // Inventory
  public func addInventoryItem(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    inventoryItems := append(inventoryItems, id, data);
    id;
  };

  public func updateInventoryItem(id : Nat, data : Text) : async Bool {
    switch (findById(inventoryItems, id)) {
      case (?_) {
        inventoryItems := updateById(inventoryItems, id, data);
        true;
      };
      case null { false };
    };
  };

  public func deleteInventoryItem(id : Nat) : async Bool {
    switch (findById(inventoryItems, id)) {
      case (?_) {
        inventoryItems := removeById(inventoryItems, id);
        true;
      };
      case null { false };
    };
  };

  public query func listInventory(vendorId : Nat) : async [Text] {
    filterByVendor(inventoryItems, vendorId);
  };

  // Notifications
  public func createNotification(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    notifications := append(notifications, id, data);

    // Attempt to send email if email field is present in JSON
    let emailPrefix = "\"email\":\"";
    switch (data.split(#text emailPrefix).next()) {
      case (?afterEmail) {
        switch (afterEmail.split(#text "\"").next()) {
          case (?emailAddress) {
            if (emailAddress.size() > 0 and emailAddress.contains(#text "@")) {
              let subjectPrefix = "\"notificationType\":\"";
              let subject = switch (data.split(#text subjectPrefix).next()) {
                case (?afterType) {
                  switch (afterType.split(#text "\"").next()) {
                    case (?nt) { "Koovix Alert: " # nt };
                    case null { "Koovix Alert" };
                  };
                };
                case null { "Koovix Alert" };
              };
              let messagePrefix = "\"message\":\"";
              let body = switch (data.split(#text messagePrefix).next()) {
                case (?afterMsg) {
                  switch (afterMsg.split(#text "\"").next()) {
                    case (?msg) { msg };
                    case null { "You have a new notification." };
                  };
                };
                case null { "You have a new notification." };
              };
              ignore await EmailClient.sendServiceEmail("alerts", [emailAddress], subject, body);
            };
          };
          case null {};
        };
      };
      case null {};
    };

    id;
  };

  public func markNotificationRead(id : Nat) : async Bool {
    switch (findById(notifications, id)) {
      case (?n) {
        let updated = n # ",\"read\":true";
        notifications := updateById(notifications, id, updated);
        true;
      };
      case null { false };
    };
  };

  public query func listNotifications(userId : Nat) : async [Text] {
    filterByUserId(notifications, userId);
  };

  // Support
  public func createSupportTicket(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    supportTickets := append(supportTickets, id, data);
    id;
  };

  public func updateSupportTicket(id : Nat, data : Text) : async Bool {
    switch (findById(supportTickets, id)) {
      case (?_) {
        supportTickets := updateById(supportTickets, id, data);
        true;
      };
      case null { false };
    };
  };

  public query func getSupportTicket(id : Nat) : async ?Text {
    findById(supportTickets, id);
  };

  public query func listSupportTickets() : async [Text] {
    supportTickets.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  // Audit
  public func addAuditLog(data : Text) : async Nat {
    let id = nextId;
    nextId += 1;
    auditLogs := append(auditLogs, id, data);
    id;
  };

  public query func listAuditLogs() : async [Text] {
    auditLogs.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  // Vendor KYC Documents
  public func updateVendorKycDocuments(vendorId : Text, passportKey : Text, nationalIdKey : Text, bvnDocKey : ?Text) : async { #ok : Text; #err : Text } {
    let idPrefix = "\"id\":" # vendorId;
    switch (vendors.find<(Nat, Text)>(func((_, v)) { v.contains(#text idPrefix) })) {
      case (?(id, v)) {
        let bvnPart = switch (bvnDocKey) {
          case (?key) { ",\"bvnDocKey\":\"" # key # "\"" };
          case null { ",\"bvnDocKey\":null" };
        };
        let updated = v # ",\"passportPhotoKey\":\"" # passportKey # "\",\"nationalIdKey\":\"" # nationalIdKey # "\"" # bvnPart # ",\"kycStatus\":\"pending-review\"";
        vendors := updateById(vendors, id, updated);
        #ok("KYC documents updated");
      };
      case null { #err("Vendor not found") };
    };
  };

  // Device Registration
  public func registerDevice(serialNumber : Text, vendorId : Text, agentId : Text) : async { #ok : Text; #err : Text } {
    let serialPrefix = "\"serialNumber\":\"" # serialNumber # "\"";
    let existing = devices.find(func((_, v)) { v.contains(#text serialPrefix) });
    switch (existing) {
      case (?_) { #err("Device already registered") };
      case null {
        let id = nextId;
        nextId += 1;
        let deviceJson = "{\"id\":" # id.toText() # ",\"serialNumber\":\"" # serialNumber # "\",\"vendorId\":" # vendorId # ",\"status\":\"inactive\",\"activatedAt\":null,\"lockedAt\":null,\"healthStatus\":\"ok\",\"lastSyncAt\":null}";
        devices := append(devices, id, deviceJson);
        let auditData = "{\"userId\":" # agentId # ",\"auditAction\":\"create\",\"resourceType\":\"device\",\"resourceId\":\"" # id.toText() # "\",\"ipAddress\":\"\",\"timestamp\":" # now().toText() # "}";
        ignore await addAuditLog(auditData);
        #ok(deviceJson);
      };
    };
  };

  // Vendor-scoped queries
  public func getVendorDevices(vendorId : Text) : async [Text] {
    let prefix = "\"vendorId\":" # vendorId;
    let matched = devices.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  public func getVendorPayments(vendorId : Text) : async [Text] {
    let prefix = "\"vendorId\":" # vendorId;
    let matched = payments.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  public func getVendorInventory(vendorId : Text) : async [Text] {
    let prefix = "\"vendorId\":" # vendorId;
    let matched = inventoryItems.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  public func getVendorNotifications(vendorId : Text) : async [Text] {
    let prefix = "\"userId\":" # vendorId;
    let matched = notifications.filter(func((_, v)) { v.contains(#text prefix) });
    matched.map<(Nat, Text), Text>(func((_, v)) { v });
  };

  // Admin Dashboard
  public func getAdminStats() : async { totalVendors : Nat; activeDevices : Nat; totalRevenue : Float; pendingKyc : Nat } {
    let totalVendors = vendors.size();
    let activeDevices = devices.filter(func((_, v)) {
      v.contains(#text "\"status\":\"activated\"") or v.contains(#text "\"status\":\"active\"")
    }).size();
    var revenueNat : Nat = 0;
    for ((_, p) in payments.vals()) {
      if (p.contains(#text "\"status\":\"success\"") or p.contains(#text "\"status\":\"completed\"")) {
        let amountPrefix = "\"amount\":";
        switch (p.split(#text amountPrefix).next()) {
          case (?afterAmount) {
            switch (afterAmount.split(#text ",").next()) {
              case (?amountStr) {
                switch (Nat.fromText(amountStr)) {
                  case (?amount) { revenueNat += amount };
                  case null {};
                };
              };
              case null {};
            };
          };
          case null {};
        };
      };
    };
    let pendingKyc = vendors.filter(func((_, v)) {
      v.contains(#text "\"kycStatus\":\"pending\"") or v.contains(#text "\"kycStatus\":\"pending-review\"")
    }).size();
    { totalVendors; activeDevices; totalRevenue = Float.fromInt(revenueNat.toInt()); pendingKyc };
  };

  // Admin IoT Monitor
  public func getDeviceMetricsSummary() : async [{ deviceId : Text; serialNumber : Text; latestReading : ?Text; status : Text }] {
    devices.map<(Nat, Text), { deviceId : Text; serialNumber : Text; latestReading : ?Text; status : Text }>(
      func((id, d)) {
        let deviceId = id.toText();
        let serialPrefix = "\"serialNumber\":\"";
        let serialNumber = switch (d.split(#text serialPrefix).next()) {
          case (?afterSerial) {
            switch (afterSerial.split(#text "\"").next()) {
              case (?s) { s };
              case null { "" };
            };
          };
          case null { "" };
        };
        let statusPrefix = "\"status\":\"";
        let status = switch (d.split(#text statusPrefix).next()) {
          case (?afterStatus) {
            switch (afterStatus.split(#text "\"").next()) {
              case (?s) { s };
              case null { "unknown" };
            };
          };
          case null { "unknown" };
        };
        let deviceReadings = filterByDeviceId(iotReadings, id);
        var latest : ?Text = null;
        var latestTs : Nat = 0;
        for (reading in deviceReadings.vals()) {
          let tsPrefix = "\"timestamp\":";
          switch (reading.split(#text tsPrefix).next()) {
            case (?afterTs) {
              switch (afterTs.split(#text ",").next()) {
                case (?tsStr) {
                  switch (Nat.fromText(tsStr)) {
                    case (?ts) {
                      if (ts > latestTs) {
                        latestTs := ts;
                        latest := ?reading;
                      };
                    };
                    case null {};
                  };
                };
                case null {};
              };
            };
            case null {};
          };
        };
        { deviceId; serialNumber; latestReading = latest; status };
      },
    );
  };
}
