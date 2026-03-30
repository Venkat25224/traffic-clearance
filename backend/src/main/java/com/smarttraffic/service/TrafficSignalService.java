package com.smarttraffic.service;

import com.smarttraffic.dto.SignalUpdateRequest;
import com.smarttraffic.model.Ambulance;
import com.smarttraffic.model.TrafficSignal;
import com.smarttraffic.model.TrafficSignal.SignalStatus;
import com.smarttraffic.repository.TrafficSignalRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TrafficSignalService {

    private final TrafficSignalRepository signalRepository;

    @Value("${app.ambulance.proximity-threshold-meters:500.0}")
    private double proximityThreshold;

    public List<TrafficSignal> getAllSignals() {
        return signalRepository.findAll();
    }

    public TrafficSignal createSignal(TrafficSignal signal) {
        signal.setStatus(SignalStatus.RED);
        return signalRepository.save(signal);
    }

    public TrafficSignal updateSignal(Long id, SignalUpdateRequest request) {
        TrafficSignal signal = signalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signal not found: " + id));

        if (request.getStatus() != null) signal.setStatus(request.getStatus());
        if (request.getLocationName() != null) signal.setLocationName(request.getLocationName());
        if (request.getLatitude() != null) signal.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) signal.setLongitude(request.getLongitude());
        signal.setManualOverride(request.isManualOverride());

        return signalRepository.save(signal);
    }

    /**
     * Check each signal's proximity to the ambulance.
     * If within threshold and not manually overridden → set GREEN.
     * Otherwise → reset to RED.
     * Returns list of changed signal IDs.
     */
    public List<Long> checkProximityAndClear(Ambulance ambulance) {
        List<TrafficSignal> signals = signalRepository.findAll();
        List<Long> changedIds = new java.util.ArrayList<>();

        for (TrafficSignal signal : signals) {
            if (signal.isManualOverride()) continue; // respect manual overrides

            double distance = haversineDistance(
                    ambulance.getLatitude(), ambulance.getLongitude(),
                    signal.getLatitude(), signal.getLongitude()
            );

            SignalStatus newStatus = distance < proximityThreshold
                    ? SignalStatus.GREEN
                    : SignalStatus.RED;

            if (signal.getStatus() != newStatus) {
                log.info("Signal {} ({}) changed from {} to {} — distance: {:.1f}m",
                        signal.getId(), signal.getLocationName(), signal.getStatus(), newStatus, distance);
                signal.setStatus(newStatus);
                signalRepository.save(signal);
                changedIds.add(signal.getId());
            }
        }
        return changedIds;
    }

    /**
     * Haversine formula to calculate distance in meters between two lat/lng points.
     */
    private double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371000; // Earth radius in meters
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
