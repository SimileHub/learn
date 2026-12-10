package com.example.library.book;

public class BookNotFoundException extends RuntimeException {

    public BookNotFoundException(String id) {
        super("找不到 id 为 " + id + " 的书");
    }
}
