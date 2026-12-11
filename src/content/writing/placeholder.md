---
title: "Placeholder post"
description: "A stand-in so the Writing pages have content. It is removed when the first real post is published."
pubDate: 2026-12-11
tags: [engineering, java]
---

This is a placeholder, not a real post. It exists so the Writing index, the post page, the tag pages and the RSS feed have something to show while the first real posts are written. Delete this file when the first real post is published.

It also shows how a post is set: the drop cap on the first paragraph, the reading column, the date, the reading time and the tags above it, and a highlighted code block like the one below.

```java
// A Spring controller that returns one book by its ID.
@RestController
@RequestMapping("/books")
class BookController {

    private final BookService books;

    BookController(BookService books) {
        this.books = books;
    }

    @GetMapping("/{id}")
    BookResponse find(@PathVariable long id) {
        return books.find(id).orElseThrow(() -> new BookNotFoundException(id));
    }
}
```

Inline code such as `BookService` uses the mono family as well. Real posts live in `src/content/writing/` as Markdown files, one per post.
