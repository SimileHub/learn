package com.example.library.book;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BookService {

    private final Map<String, Book> books = new ConcurrentHashMap<>();

    public BookService() {
        seed("设计数据密集型应用", "Martin Kleppmann", 2017, List.of("架构", "数据"), 3);
        seed("Spring 实战", "Craig Walls", 2022, List.of("Java", "Spring"), 2);
        seed("HTTP 权威指南", "David Gourley", 2002, List.of("网络"), 1);
    }

    private void seed(String title, String author, int year, List<String> tags, int hoursAgo) {
        Book book = new Book(
                UUID.randomUUID().toString(),
                title,
                author,
                year,
                tags,
                Instant.now().minusSeconds(hoursAgo * 3600L)
        );
        books.put(book.id(), book);
    }

    public List<Book> list(String q) {
        String keyword = q == null ? "" : q.trim().toLowerCase();
        return books.values().stream()
                .filter(book -> keyword.isEmpty() || (
                        book.title() + " " + book.author() + " " + String.join(" ", book.tags())
                ).toLowerCase().contains(keyword))
                .sorted(Comparator.comparing(Book::createdAt).reversed())
                .toList();
    }

    public Book get(String id) {
        Book book = books.get(id);
        if (book == null) {
            throw new BookNotFoundException(id);
        }
        return book;
    }

    public Book create(BookRequest request) {
        Book book = new Book(
                UUID.randomUUID().toString(),
                request.title().trim(),
                request.author().trim(),
                request.year(),
                List.copyOf(request.tags()),
                Instant.now()
        );
        books.put(book.id(), book);
        return book;
    }

    public Book update(String id, BookPatch patch) {
        Book current = get(id);
        Book updated = new Book(
                current.id(),
                patch.title() == null ? current.title() : patch.title().trim(),
                patch.author() == null ? current.author() : patch.author().trim(),
                patch.year() == null ? current.year() : patch.year(),
                patch.tags() == null ? current.tags() : List.copyOf(patch.tags()),
                current.createdAt()
        );
        books.put(id, updated);
        return updated;
    }

    public void delete(String id) {
        if (books.remove(id) == null) {
            throw new BookNotFoundException(id);
        }
    }
}
