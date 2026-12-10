package com.example.library.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.util.List;

public record BookPatch(
        @Size(min = 1, max = 80, message = "标题长度需要在 1–80 之间")
        String title,

        @Size(min = 1, max = 60, message = "作者长度需要在 1–60 之间")
        String author,

        @Min(value = 1000, message = "年份不能早于 1000")
        @Max(value = 2100, message = "年份不能晚于 2100")
        Integer year,

        @Size(max = 6, message = "最多 6 个标签")
        List<@Size(min = 1, max = 20) String> tags
) {
    public boolean isEmpty() {
        return title == null && author == null && year == null && tags == null;
    }
}
