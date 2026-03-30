package com.smarttraffic.controller;

import com.smarttraffic.dto.LocationUpdateRequest;
import com.smarttraffic.model.Ambulance;
import com.smarttraffic.service.AmbulanceService;
import com.smarttraffic.websocket.WebSocketEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ambulance")
@RequiredArgsConstructor
public class AmbulanceController {

    private final AmbulanceService ambulanceService;
    private final WebSocketEventPublisher wsPublisher;

    @GetMapping
    public ResponseEntity<List<Ambulance>> getAllAmbulances() {
        return ResponseEntity.ok(ambulanceService.getAllAmbulances());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ambulance> getAmbulance(@PathVariable Long id) {
        return ambulanceService.getAmbulanceById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/update-location")
    public ResponseEntity<Ambulance> updateLocation(
            @PathVariable Long id,
            @RequestBody LocationUpdateRequest request) {
        Ambulance updated = ambulanceService.updateLocation(id, request);
        // Broadcast the full state update via WebSocket
        wsPublisher.broadcastUpdate(updated, "LOCATION_UPDATE", null);
        return ResponseEntity.ok(updated);
    }
}
