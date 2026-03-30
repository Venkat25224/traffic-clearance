package com.smarttraffic.config;

import com.smarttraffic.model.Ambulance;
import com.smarttraffic.model.Ambulance.AmbulanceStatus;
import com.smarttraffic.model.TrafficSignal;
import com.smarttraffic.model.TrafficSignal.SignalStatus;
import com.smarttraffic.repository.AmbulanceRepository;
import com.smarttraffic.repository.TrafficSignalRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final TrafficSignalRepository signalRepository;
    private final AmbulanceRepository ambulanceRepository;

    @Override
    public void run(String... args) {
        log.info("Seeding sample data...");

        // Seed Traffic Signals around Bangalore city center
        List<TrafficSignal> signals = List.of(
            TrafficSignal.builder()
                .latitude(12.9716).longitude(77.5946)
                .status(SignalStatus.RED).locationName("MG Road Junction")
                .manualOverride(false).build(),
            TrafficSignal.builder()
                .latitude(12.9741).longitude(77.6101)
                .status(SignalStatus.RED).locationName("Brigade Road Junction")
                .manualOverride(false).build(),
            TrafficSignal.builder()
                .latitude(12.9767).longitude(77.5713)
                .status(SignalStatus.RED).locationName("Silk Board Junction")
                .manualOverride(false).build(),
            TrafficSignal.builder()
                .latitude(12.9352).longitude(77.6245)
                .status(SignalStatus.RED).locationName("Koramangala Signal")
                .manualOverride(false).build(),
            TrafficSignal.builder()
                .latitude(12.9698).longitude(77.7499)
                .status(SignalStatus.RED).locationName("Whitefield Main")
                .manualOverride(false).build(),
            TrafficSignal.builder()
                .latitude(13.0358).longitude(77.5970)
                .status(SignalStatus.RED).locationName("Hebbal Flyover")
                .manualOverride(false).build()
        );
        signalRepository.saveAll(signals);

        // Seed one ambulance starting at Cubbon Park
        ambulanceRepository.save(
            Ambulance.builder()
                .latitude(12.9763).longitude(77.5929)
                .status(AmbulanceStatus.ACTIVE)
                .vehicleNumber("KA-01-F-1234")
                .build()
        );

        log.info("Sample data seeded: {} signals, 1 ambulance", signals.size());
    }
}
