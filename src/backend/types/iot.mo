import Common "common";

module {
  public type IoTReading = {
    id : Common.ReadingId;
    deviceId : Common.DeviceId;
    timestamp : Common.Timestamp;
    internalTemp : Float;
    externalTemp : Float;
    coolingEfficiency : Float;
    compressorStatus : Common.CompressorStatus;
    batteryPercent : Nat;
    chargingSource : Common.ChargingSource;
    runtimeHours : Float;
    batteryHealth : Common.BatteryHealth;
    solarInputW : Float;
    dailySolarKwh : Float;
    monthlySolarKwh : Float;
    dailyPedalWh : Float;
    weeklyPedalWh : Float;
    monthlyPedalWh : Float;
  };

  public type IoTReadingInput = {
    deviceId : Common.DeviceId;
    internalTemp : Float;
    externalTemp : Float;
    coolingEfficiency : Float;
    compressorStatus : Common.CompressorStatus;
    batteryPercent : Nat;
    chargingSource : Common.ChargingSource;
    runtimeHours : Float;
    batteryHealth : Common.BatteryHealth;
    solarInputW : Float;
    dailySolarKwh : Float;
    monthlySolarKwh : Float;
    dailyPedalWh : Float;
    weeklyPedalWh : Float;
    monthlyPedalWh : Float;
  };
}
