package com.smarttraffic.dto;

import com.smarttraffic.model.Ambulance;
import com.smarttraffic.model.TrafficSignal;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RealtimeUpdate {
    private Ambulance ambulance;
    private List<TrafficSignal> signals;
    private String eventType; // LOCATION_UPDATE, SIGNAL_CHANGE, MANUAL_OVERRIDE
    private Long changedSignalId; // which signal changed (if any)
}
