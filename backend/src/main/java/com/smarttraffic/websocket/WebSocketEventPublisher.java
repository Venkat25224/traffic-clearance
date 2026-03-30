package com.smarttraffic.websocket;

import com.smarttraffic.dto.RealtimeUpdate;
import com.smarttraffic.model.Ambulance;
import com.smarttraffic.model.TrafficSignal;
import com.smarttraffic.repository.TrafficSignalRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;
    private final TrafficSignalRepository signalRepository;

    /**
     * Broadcast the full current state (ambulance + all signals) to /topic/updates
     */
    public void broadcastUpdate(Ambulance ambulance, String eventType, Long changedSignalId) {
        List<TrafficSignal> signals = signalRepository.findAll();
        RealtimeUpdate update = new RealtimeUpdate(ambulance, signals, eventType, changedSignalId);
        log.debug("Broadcasting WebSocket update: eventType={}", eventType);
        messagingTemplate.convertAndSend("/topic/updates", update);
    }

    /**
     * Broadcast without a specific ambulance reference (signal-only update)
     */
    public void broadcastSignalUpdate(List<TrafficSignal> signals, String eventType, Long changedSignalId) {
        RealtimeUpdate update = new RealtimeUpdate(null, signals, eventType, changedSignalId);
        messagingTemplate.convertAndSend("/topic/updates", update);
    }
}
