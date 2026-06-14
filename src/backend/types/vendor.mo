import Common "common";

module {
  public type Vendor = {
    id : Common.UserId;
    userId : Principal;
    fullName : Text;
    phone : Text;
    email : Text;
    businessType : Common.BusinessType;
    businessLocation : Text;
    storeLocation : Text;
    deviceSerialNumber : Text;
    nationalIdUrl : Text;
    bvnNumber : Text;
    ninNumber : Text;
    passportPhotoUrl : Text;
    passportPhotoKey : ?Text;
    nationalIdKey : ?Text;
    bvnDocKey : ?Text;
    kycStatus : Common.KycStatus;
    kycRejectionReason : ?Text;
    role : Common.Role;
    createdAt : Common.Timestamp;
    suspendedAt : ?Common.Timestamp;
    assignedAgentId : ?Common.UserId;
    paymentModel : ?Common.PaymentModel;
  };

  public type VendorInput = {
    fullName : Text;
    phone : Text;
    email : Text;
    businessType : Common.BusinessType;
    businessLocation : Text;
    storeLocation : Text;
    deviceSerialNumber : Text;
    nationalIdUrl : Text;
    bvnNumber : Text;
    ninNumber : Text;
    passportPhotoUrl : Text;
    passportPhotoKey : ?Text;
    nationalIdKey : ?Text;
    bvnDocKey : ?Text;
    role : Common.Role;
  };

  public type VendorUpdate = {
    fullName : ?Text;
    phone : ?Text;
    email : ?Text;
    businessType : ?Common.BusinessType;
    businessLocation : ?Text;
    storeLocation : ?Text;
    deviceSerialNumber : ?Text;
    nationalIdUrl : ?Text;
    bvnNumber : ?Text;
    ninNumber : ?Text;
    passportPhotoUrl : ?Text;
    passportPhotoKey : ?Text;
    nationalIdKey : ?Text;
    bvnDocKey : ?Text;
    kycStatus : ?Common.KycStatus;
    kycRejectionReason : ?Text;
    role : ?Common.Role;
    suspendedAt : ?Common.Timestamp;
    assignedAgentId : ?Common.UserId;
    paymentModel : ?Common.PaymentModel;
  };
}
