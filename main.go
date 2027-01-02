package main

import (
	"crypto/sha256"
	"embed"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"time"
)

//go:embed web/*
var assets embed.FS
var bearer = regexp.MustCompile("^Bearer ([a-f0-9]{64})$")

func server(dir string) http.Handler {
	root, err := fs.Sub(assets, "web")
	if err != nil {
		panic(err)
	}
	mux := http.NewServeMux()
	mux.Handle("/", http.FileServerFS(root))
	// Serve one embedded reference per listening request.
	mux.HandleFunc("GET /samples/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		if len(id) != 7 || strings.Trim(id, "0123456789") != "" {
			http.NotFound(w, r)
			return
		}
		wav, err := fs.ReadFile(root, "voice/"+id+".wav")
		if err != nil {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string][]byte{"pcmWav": wav})
	})
	var lock sync.Mutex
	mux.HandleFunc("/api/progress", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		id := bearer.FindStringSubmatch(r.Header.Get("Authorization"))
		if id == nil {
			http.Error(w, "unauthorized", 401)
			return
		}
		file := filepath.Join(dir, fmt.Sprintf("%x.json", sha256.Sum256([]byte(id[1]))))
		lock.Lock()
		defer lock.Unlock()
		switch r.Method {
		case "GET":
			data, err := os.ReadFile(file)
			if os.IsNotExist(err) {
				http.NotFound(w, r)
				return
			}
			if err != nil {
				http.Error(w, "read", 500)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			w.Write(data)
		case "PUT":
			var p struct {
				Week    *weekNotes       `json:"week,omitempty"`
				Minutes int              `json:"minutes,omitempty"`
				Intro   map[string]int64 `json:"intro,omitempty"`
				Day     int              `json:"day"`
				Cards   map[string]struct {
					First int64 `json:"first,omitempty"`
					D1    *bool `json:"d1,omitempty"`
					D7    *bool `json:"d7,omitempty"`
					Step  int   `json:"step"`
					Due   int64 `json:"due"`
				} `json:"cards"`
				Done    map[string]bool `json:"done"`
				History []struct {
					Level   string `json:"level"`
					At      int64  `json:"at"`
					Answers []int  `json:"answers"`
				} `json:"history"`
			}
			dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
			dec.DisallowUnknownFields()
			if dec.Decode(&p) != nil || dec.Decode(new(any)) != io.EOF || p.Day < 1 || p.Day > 238 || p.Cards == nil || p.Done == nil || p.History == nil || len(p.History) > 100 || len(p.Intro) > 49 || len(p.Done) > 238 || len(p.Cards) > 6387 {
				http.Error(w, "invalid", 400)
				return
			}
			if !p.Week.valid() {
				http.Error(w, "week", 400)
				return
			}
			switch p.Minutes {
			case 0, 15, 30, 60, 90, 120, 180:
			default:
				http.Error(w, "minutes", 400)
				return
			}
			for _, c := range p.Cards {
				if c.First < 0 || c.Step < 0 || c.Step > 6 || c.Due < 0 {
					http.Error(w, "card", 400)
					return
				}
			}
			for _, h := range p.History {
				for _, a := range h.Answers {
					if a < -1 || a > 3 {
						http.Error(w, "answer", 400)
						return
					}
				}
				if !(h.Level == "N5" || h.Level == "N4" || h.Level == "N3" || h.Level == "N2") || len(h.Answers) != 8 {
					http.Error(w, "exam", 400)
					return
				}
			}
			data, _ := json.Marshal(p)
			if os.MkdirAll(dir, 0700) != nil || os.WriteFile(file+".tmp", data, 0600) != nil || os.Rename(file+".tmp", file) != nil {
				http.Error(w, "save", 500)
				return
			}
			w.WriteHeader(204)
		default:
			w.WriteHeader(405)
		}
	})
	return mux
}
func main() {
	addr := os.Getenv("MUGI_ADDR")
	if addr == "" {
		addr = "127.0.0.1:8787"
	}
	s := http.Server{Addr: addr, Handler: server("var"), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 15 * time.Second, WriteTimeout: 30 * time.Second}
	log.Println(addr)
	log.Fatal(s.ListenAndServe())
}
