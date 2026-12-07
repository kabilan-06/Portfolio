package com.kabilan.portfolio.model;

import java.time.Instant;

public record ContactResponse(
        boolean success,
        String message,
        Instant receivedAt
) {}
