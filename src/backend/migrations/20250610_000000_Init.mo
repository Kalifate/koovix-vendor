module {
  public type OldActor = {};

  public type NewActor = {
    nextId : Nat;
    vendors : [(Nat, Text)];
    devices : [(Nat, Text)];
    iotReadings : [(Nat, Text)];
    payments : [(Nat, Text)];
    leaseContracts : [(Nat, Text)];
    paygAccounts : [(Nat, Text)];
    inventoryItems : [(Nat, Text)];
    notifications : [(Nat, Text)];
    supportTickets : [(Nat, Text)];
    auditLogs : [(Nat, Text)];
  };

  public func migration(_ : OldActor) : NewActor {
    {
      nextId = 1;
      vendors = [];
      devices = [];
      iotReadings = [];
      payments = [];
      leaseContracts = [];
      paygAccounts = [];
      inventoryItems = [];
      notifications = [];
      supportTickets = [];
      auditLogs = [];
    };
  };
};
