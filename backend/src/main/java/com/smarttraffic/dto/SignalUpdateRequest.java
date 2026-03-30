package com.smarttraffic.dto;

import com.smarttraffic.model.TrafficSignal.SignalStatus;
import lombok.Data;

@Data
public class SignalUpdateRequest {
    private SignalStatus status;
    private String locationName;
    private Double latitude;
    private Double longitude;
    private boolean manualOverride;
}
