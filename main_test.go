package main

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestBackup(t *testing.T) {
	s := server(t.TempDir())
	call := func(method, id, body string, want int) string {
		r := httptest.NewRequest(method, "/api/progress", strings.NewReader(body))
		r.Header.Set("Authorization", "Bearer "+id)
		w := httptest.NewRecorder()
		s.ServeHTTP(w, r)
		if w.Code != want {
			t.Fatalf("%d %s", w.Code, w.Body.String())
		}
		return w.Body.String()
	}
	key := strings.Repeat("a", 64)
	sample := `{"day":1,"cards":{"abc":{"first":100,"d1":false,"d7":true,"step":1,"due":200}},"done":{},"history":[]}`
	call("PUT", key, sample, 204)
	if call("GET", key, "", 200) != sample {
		t.Fatal("lost review results")
	}
	call("GET", "../bad", "", 401)
	call("PUT", key, "{}", 400)
	data := `{"day":5,"cards":{},"done":{},"history":[]}`
	call("PUT", key, strings.Replace(data, "{", `{"minutes":13,`, 1), 400)
	call("PUT", key, strings.Replace(data, "{", `{"minutes":30,`, 1), 204)
	call("PUT", key, data, 204)
	call("PUT", key, data, 204)
	call("GET", strings.Repeat("b", 64), "", 404)
	if call("GET", key, "", 200) != data {
		t.Fatal("roundtrip")
	}
}
