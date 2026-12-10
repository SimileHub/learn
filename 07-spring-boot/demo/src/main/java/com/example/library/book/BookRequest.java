package com.example.library.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record BookRequest(
        @NotBlank(message = "标题不能为空")
        @Size(max = 80, message = "标题最多 80 个字符")
        String title,

        @NotBlank(message = "作者不能为空")
        @Size(max = 60, message = "作者最多 60 个字符")
        String author,

        @Min(value = 1000, message = "年份不能早于 1000")
        @Max(value = 2100, message = "年份不能晚于 2100")
        int year,

        @Size(max = 6, message = "最多 6 个标签")
        List<@NotBlank @Size(max = 20) String> tags
) {
    public BookRequest {
        tags = tags == null ? List.of() : List.copyOf(tags);
    }
}
