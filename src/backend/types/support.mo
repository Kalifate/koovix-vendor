import Common "common";

module {
  public type SupportTicket = {
    id : Common.TicketId;
    vendorId : Common.UserId;
    agentId : ?Common.UserId;
    issueType : Text;
    description : Text;
    ticketStatus : Common.TicketStatus;
    priority : Common.Priority;
    deviceId : ?Common.DeviceId;
    internalNotes : ?Text;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
  };

  public type TicketInput = {
    vendorId : Common.UserId;
    issueType : Text;
    description : Text;
    priority : Common.Priority;
    deviceId : ?Common.DeviceId;
  };

  public type TicketUpdate = {
    agentId : ?Common.UserId;
    issueType : ?Text;
    description : ?Text;
    ticketStatus : ?Common.TicketStatus;
    priority : ?Common.Priority;
    deviceId : ?Common.DeviceId;
    internalNotes : ?Text;
  };
}
