package com.kabilan.portfolio.service;

import com.kabilan.portfolio.model.ContactRequest;
import com.kabilan.portfolio.model.ContactResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class ContactService {

    private static final Logger log = LoggerFactory.getLogger(ContactService.class);
    private final List<ContactRecord> messages = new CopyOnWriteArrayList<>();

    public ContactResponse submit(ContactRequest request) {
        Instant now = Instant.now();
        messages.add(new ContactRecord(request.name(), request.email(), request.subject(), request.message(), now));
        log.info("Portfolio contact message received from {} <{}>", request.name(), request.email());
        return new ContactResponse(
                true,
                "Thank you, " + request.name() + "! Your message has been received.",
                now
        );
    }

    public List<ContactRecord> getRecentMessages() {
        return List.copyOf(messages);
    }

    public record ContactRecord(
            String name,
            String email,
            String subject,
            String message,
            Instant receivedAt
    ) {}
}
