package com.smarttraffic.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "traffic_signals")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrafficSignal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SignalStatus status;

    @Column(nullable = false)
    private String locationName;

    @Column
    private boolean manualOverride;

    public enum SignalStatus {
        RED, YELLOW, GREEN
    }
}
