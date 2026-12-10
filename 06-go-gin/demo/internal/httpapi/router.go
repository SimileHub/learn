package httpapi

import (
	"crypto/rand"
	"encoding/hex"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"example.com/gin-books/internal/book"
)

type Handler struct {
	store *book.Store
}

func NewRouter(store *book.Store) *gin.Engine {
	router := gin.New()
	router.Use(gin.Logger(), gin.Recovery(), RequestID())

	handler := &Handler{store: store}

	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"ok": true})
	})

	api := router.Group("/api")
	books := api.Group("/books")
	{
		books.GET("", handler.list)
		books.POST("", handler.create)
		books.GET("/:id", handler.get)
		books.PATCH("/:id", handler.update)
		books.DELETE("/:id", handler.delete)
	}

	return router
}

func RequestID() gin.HandlerFunc {
	return func(c *gin.Context) {
		id := c.GetHeader("X-Request-Id")
		if id == "" {
			buf := make([]byte, 6)
			if _, err := rand.Read(buf); err == nil {
				id = hex.EncodeToString(buf)
			}
		}
		c.Set("request_id", id)
		c.Header("X-Request-Id", id)
		c.Next()
	}
}

func (h *Handler) list(c *gin.Context) {
	page := positiveInt(c.Query("page"), 1, 1000)
	pageSize := positiveInt(c.Query("pageSize"), 5, 50)

	items, total := h.store.List(c.Query("q"), page, pageSize)
	c.JSON(http.StatusOK, gin.H{
		"data":     items,
		"total":    total,
		"page":     page,
		"pageSize": pageSize,
	})
}

func (h *Handler) get(c *gin.Context) {
	item, ok := h.store.Get(c.Param("id"))
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "NOT_FOUND", "message": "这本书不存在"})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) create(c *gin.Context) {
	var input book.CreateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "BAD_REQUEST",
			"message": "请求体不是合法 JSON，或字段未通过校验",
			"details": err.Error(),
		})
		return
	}

	item := h.store.Create(input)
	c.Header("Location", "/api/books/"+item.ID)
	c.JSON(http.StatusCreated, item)
}

func (h *Handler) update(c *gin.Context) {
	var input book.UpdateInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "BAD_REQUEST",
			"message": "请求体不是合法 JSON，或字段未通过校验",
			"details": err.Error(),
		})
		return
	}
	if input.Title == nil && input.Author == nil && input.Year == nil && input.Tags == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "BAD_REQUEST", "message": "没有可更新的字段"})
		return
	}

	item, ok := h.store.Update(c.Param("id"), input)
	if !ok {
		c.JSON(http.StatusNotFound, gin.H{"error": "NOT_FOUND", "message": "这本书不存在"})
		return
	}
	c.JSON(http.StatusOK, item)
}

func (h *Handler) delete(c *gin.Context) {
	if !h.store.Delete(c.Param("id")) {
		c.JSON(http.StatusNotFound, gin.H{"error": "NOT_FOUND", "message": "这本书不存在"})
		return
	}
	c.Status(http.StatusNoContent)
}

func positiveInt(raw string, fallback, max int) int {
	value, err := strconv.Atoi(raw)
	if err != nil || value < 1 {
		return fallback
	}
	return min(value, max)
}
