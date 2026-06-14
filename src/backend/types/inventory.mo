import Common "common";

module {
  public type InventoryItem = {
    id : Common.InventoryId;
    vendorId : Common.UserId;
    productType : Common.ProductType;
    quantity : Nat;
    unitPrice : Nat;
    expiryDate : Common.Timestamp;
    lowStockThreshold : Nat;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type InventoryInput = {
    vendorId : Common.UserId;
    productType : Common.ProductType;
    quantity : Nat;
    unitPrice : Nat;
    expiryDate : Common.Timestamp;
    lowStockThreshold : Nat;
  };

  public type InventoryUpdate = {
    quantity : ?Nat;
    unitPrice : ?Nat;
    expiryDate : ?Common.Timestamp;
    lowStockThreshold : ?Nat;
  };
}
