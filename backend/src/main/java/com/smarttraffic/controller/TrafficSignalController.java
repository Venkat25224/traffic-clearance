package com.smarttraffic.controller;

import com.smarttraffic.dto.SignalUpdateRequest;
import com.smarttraffic.model.TrafficSignal;
import com.smarttraffic.service.TrafficSignalService;
import com.smarttraffic.websocket.WebSocketEventPublisher;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/signals")
@RequiredArgsConstructor
public class TrafficSignalController {

    private final TrafficSignalService signalService;
    private final WebSocketEventPublisher wsPublisher;

    @GetMapping
    public ResponseEntity<List<TrafficSignal>> getAllSignals() {
        return ResponseEntity.ok(signalService.getAllSignals());
    }

    @PostMapping
    public ResponseEntity<TrafficSignal> createSignal(@RequestBody TrafficSignal signal) {
        TrafficSignal created = signalService.createSignal(signal);
        wsPublisher.broadcastSignalUpdate(signalService.getAllSignals(), "SIGNAL_CREATED", created.getId());
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrafficSignal> updateSignal(
            @PathVariable Long id,
            @RequestBody SignalUpdateRequest request) {
        // Admin manual override — set manualOverride = true
        request.setManualOverride(true);
        TrafficSignal updated = signalService.updateSignal(id, request);
        wsPublisher.broadcastSignalUpdate(signalService.getAllSignals(), "MANUAL_OVERRIDE", id);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}/override")
    public ResponseEntity<Void> clearOverride(@PathVariable Long id) {
        SignalUpdateRequest req = new SignalUpdateRequest();
        req.setManualOverride(false);
        signalService.updateSignal(id, req);
        wsPublisher.broadcastSignalUpdate(signalService.getAllSignals(), "OVERRIDE_CLEARED", id);
        return ResponseEntity.noContent().build();
    }
}
