package httpapi

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-books/internal/book"
)

func setup() *gin.Engine {
	gin.SetMode(gin.TestMode)
	return NewRouter(book.NewStore())
}

func request(t *testing.T, router http.Handler, method, path string, body any) *httptest.ResponseRecorder {
	t.Helper()

	var payload []byte
	if body != nil {
		encoded, err := json.Marshal(body)
		if err != nil {
			t.Fatalf("marshal: %v", err)
		}
		payload = encoded
	}

	req := httptest.NewRequest(method, path, bytes.NewReader(payload))
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)
	return rec
}

func TestListReturnsSeededBooks(t *testing.T) {
	rec := request(t, setup(), http.MethodGet, "/api/books", nil)
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var response struct {
		Data  []book.Book `json:"data"`
		Total int         `json:"total"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &response); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if response.Total != 3 || len(response.Data) != 3 {
		t.Fatalf("unexpected list: %+v", response)
	}
}

func TestCreateThenGet(t *testing.T) {
	router := setup()
	rec := request(t, router, http.MethodPost, "/api/books", map[string]any{
		"title":  "Go 并发编程",
		"author": "Katherine Cox-Buday",
		"year":   2017,
		"tags":   []string{"Go", "并发"},
	})
	if rec.Code != http.StatusCreated {
		t.Fatalf("status = %d, body = %s", rec.Code, rec.Body.String())
	}

	var created book.Book
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if created.ID == "" {
		t.Fatal("id is empty")
	}

	got := request(t, router, http.MethodGet, "/api/books/"+created.ID, nil)
	if got.Code != http.StatusOK {
		t.Fatalf("get status = %d", got.Code)
	}
}

func TestCreateValidation(t *testing.T) {
	rec := request(t, setup(), http.MethodPost, "/api/books", map[string]any{
		"title":  "",
		"author": "某人",
		"year":   3000,
	})
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, body = %s", rec.Code, rec.Body.String())
	}
}

func TestDeleteMissingBook(t *testing.T) {
	rec := request(t, setup(), http.MethodDelete, "/api/books/nope", nil)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("status = %d", rec.Code)
	}
}
