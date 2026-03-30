package com.smarttraffic.repository;

import com.smarttraffic.model.TrafficSignal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TrafficSignalRepository extends JpaRepository<TrafficSignal, Long> {
}
