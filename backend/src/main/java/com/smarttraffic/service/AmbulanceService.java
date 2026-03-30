package com.smarttraffic.service;

import com.smarttraffic.dto.LocationUpdateRequest;
import com.smarttraffic.model.Ambulance;
import com.smarttraffic.model.Ambulance.AmbulanceStatus;
import com.smarttraffic.repository.AmbulanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AmbulanceService {

    private final AmbulanceRepository ambulanceRepository;
    private final TrafficSignalService trafficSignalService;

    public List<Ambulance> getAllAmbulances() {
        return ambulanceRepository.findAll();
    }

    public Optional<Ambulance> getAmbulanceById(Long id) {
        return ambulanceRepository.findById(id);
    }

    /**
     * Update ambulance location, then trigger proximity check for all signals.
     * Returns updated ambulance.
     */
    public Ambulance updateLocation(Long id, LocationUpdateRequest request) {
        Ambulance ambulance = ambulanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ambulance not found: " + id));

        ambulance.setLatitude(request.getLatitude());
        ambulance.setLongitude(request.getLongitude());
        ambulance.setStatus(AmbulanceStatus.ACTIVE);
        ambulance = ambulanceRepository.save(ambulance);

        log.info("Ambulance {} moved to ({}, {})",
                id, request.getLatitude(), request.getLongitude());

        // Trigger signal proximity logic
        trafficSignalService.checkProximityAndClear(ambulance);

        return ambulance;
    }
}
