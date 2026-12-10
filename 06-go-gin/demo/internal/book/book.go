package book

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"sort"
	"strings"
	"sync"
	"time"
)

type Book struct {
	ID        string    `json:"id"`
	Title     string    `json:"title"`
	Author    string    `json:"author"`
	Year      int       `json:"year"`
	Tags      []string  `json:"tags"`
	CreatedAt time.Time `json:"createdAt"`
}

type CreateInput struct {
	Title  string   `json:"title" binding:"required,min=1,max=80"`
	Author string   `json:"author" binding:"required,min=1,max=60"`
	Year   int      `json:"year" binding:"required,gte=1000,lte=2100"`
	Tags   []string `json:"tags" binding:"max=6,dive,min=1,max=20"`
}

type UpdateInput struct {
	Title  *string   `json:"title" binding:"omitempty,min=1,max=80"`
	Author *string   `json:"author" binding:"omitempty,min=1,max=60"`
	Year   *int      `json:"year" binding:"omitempty,gte=1000,lte=2100"`
	Tags   *[]string `json:"tags" binding:"omitempty,max=6,dive,min=1,max=20"`
}

func newID() string {
	buf := make([]byte, 8)
	if _, err := rand.Read(buf); err != nil {
		return fmt.Sprintf("%d", time.Now().UnixNano())
	}
	return hex.EncodeToString(buf)
}

type Store struct {
	mu    sync.RWMutex
	items map[string]Book
}

func NewStore() *Store {
	store := &Store{items: make(map[string]Book)}
	now := time.Now().UTC()
	for _, item := range []struct {
		title, author string
		year          int
		tags          []string
	}{
		{"设计数据密集型应用", "Martin Kleppmann", 2017, []string{"架构", "数据"}},
		{"Go 语言实战", "William Kennedy", 2017, []string{"Go", "后端"}},
		{"HTTP 权威指南", "David Gourley", 2002, []string{"网络"}},
	} {
		id := newID()
		store.items[id] = Book{
			ID:        id,
			Title:     item.title,
			Author:    item.author,
			Year:      item.year,
			Tags:      item.tags,
			CreatedAt: now.Add(-time.Duration(len(store.items)) * time.Hour),
		}
	}
	return store
}

func (s *Store) List(q string, page, pageSize int) ([]Book, int) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	keyword := strings.ToLower(strings.TrimSpace(q))
	all := make([]Book, 0, len(s.items))
	for _, item := range s.items {
		haystack := strings.ToLower(item.Title + " " + item.Author + " " + strings.Join(item.Tags, " "))
		if keyword == "" || strings.Contains(haystack, keyword) {
			all = append(all, item)
		}
	}
	sort.Slice(all, func(i, j int) bool {
		return all[i].CreatedAt.After(all[j].CreatedAt)
	})

	total := len(all)
	start := (page - 1) * pageSize
	if start >= total {
		return []Book{}, total
	}
	end := min(start+pageSize, total)
	return all[start:end], total
}

func (s *Store) Get(id string) (Book, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	item, ok := s.items[id]
	return item, ok
}

func (s *Store) Create(input CreateInput) Book {
	s.mu.Lock()
	defer s.mu.Unlock()

	item := Book{
		ID:        newID(),
		Title:     input.Title,
		Author:    input.Author,
		Year:      input.Year,
		Tags:      append([]string{}, input.Tags...),
		CreatedAt: time.Now().UTC(),
	}
	s.items[item.ID] = item
	return item
}

func (s *Store) Update(id string, input UpdateInput) (Book, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()

	item, ok := s.items[id]
	if !ok {
		return Book{}, false
	}
	if input.Title != nil {
		item.Title = *input.Title
	}
	if input.Author != nil {
		item.Author = *input.Author
	}
	if input.Year != nil {
		item.Year = *input.Year
	}
	if input.Tags != nil {
		item.Tags = append([]string{}, (*input.Tags)...)
	}
	s.items[id] = item
	return item, true
}

func (s *Store) Delete(id string) bool {
	s.mu.Lock()
	defer s.mu.Unlock()

	if _, ok := s.items[id]; !ok {
		return false
	}
	delete(s.items, id)
	return true
}
