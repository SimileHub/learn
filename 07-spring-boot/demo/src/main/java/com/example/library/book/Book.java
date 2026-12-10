package com.example.library.book;

import java.time.Instant;
import java.util.List;

public record Book(
        String id,
        String title,
        String author,
        int year,
        List<String> tags,
        Instant createdAt
) {
}
