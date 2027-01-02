package main

import "regexp"

type weekNotes struct {
	Drills    map[string]int      `json:"drills,omitempty"`
	Kana      map[string]bool     `json:"kana,omitempty"`
	Units     map[string]int      `json:"units,omitempty"`
	Library   []int               `json:"library,omitempty"`
	Words     map[string][]string `json:"words,omitempty"`
	Revision  int64               `json:"revision"`
	Runs      map[string]weekRun  `json:"runs"`
	Completed map[string]struct {
		At    int64 `json:"at"`
		Start int   `json:"start"`
		Quiet bool  `json:"quiet"`
	} `json:"completed"`
	Events []weekAnswer    `json:"events"`
	Hints  map[string]bool `json:"hints,omitempty"`
}
type weekRun struct {
	Index int  `json:"index"`
	Start int  `json:"start"`
	Quiet bool `json:"quiet,omitempty"`
	Steps []struct {
		Mode    string      `json:"mode"`
		Text    string      `json:"text,omitempty"`
		Options []string    `json:"options,omitempty"`
		Meaning string      `json:"meaning,omitempty"`
		Retry   bool        `json:"retry,omitempty"`
		Hint    bool        `json:"hint,omitempty"`
		Result  *weekAnswer `json:"result,omitempty"`
	} `json:"steps"`
}
type weekAnswer struct {
	Lesson int    `json:"d"`
	Day    int    `json:"day,omitempty"`
	At     int64  `json:"at"`
	Mode   string `json:"mode"`
	Text   string `json:"text"`
	Answer string `json:"answer"`
	OK     bool   `json:"ok"`
	Hint   bool   `json:"hint"`
	Retry  bool   `json:"retry,omitempty"`
}

var kanaText = regexp.MustCompile("^[あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ]+$")
var lessonKey = regexp.MustCompile("^[1-7]$")

func (a weekAnswer) valid() bool {
	if a.Lesson < 1 || a.Lesson > 7 || a.At <= 0 || !kanaText.MatchString(a.Text) || len(a.Answer) > 100 {
		return false
	}
	switch a.Mode {
	case "read":
		return len(a.Text) == 3
	case "listen":
		return len(a.Text) == 3 && len(a.Answer) == 3 && kanaText.MatchString(a.Answer)
	case "join":
		return kanaText.MatchString(a.Answer)
	case "review":
		return a.Day == 1 || a.Day == 7
	}
	return false
}
func (w *weekNotes) valid() bool {
	if w == nil {
		return true
	}
	if len(w.Drills) > 5000 {
		return false
	}
	for k, v := range w.Drills {
		if (v != 1 && v != 2) || !drillKey.MatchString(k) {
			return false
		}
	}
	for k, v := range w.Kana {
		if !kanaKey.MatchString(k) || !v {
			return false
		}
	}
	for k, stage := range w.Units {
		if !unitKey.MatchString(k) || stage < 1 || stage > 3 {
			return false
		}
	}
	if len(w.Library) > 4 {
		return false
	}
	for i, a := range w.Library {
		if a < 0 || a > [4]int{0, 3, 2, 1}[i] {
			return false
		}
	}
	if w.Runs == nil || w.Completed == nil || w.Events == nil || w.Revision < 0 {
		return false
	}
	for _, a := range w.Events {
		if !a.valid() {
			return false
		}
	}
	for k, v := range w.Completed {
		if !lessonKey.MatchString(k) || v.Start < 0 || v.Start > len(w.Events) || v.At <= 0 {
			return false
		}
	}
	for k, r := range w.Runs {
		if !lessonKey.MatchString(k) || r.Index < 0 || r.Index >= len(r.Steps) || len(r.Steps) > 60 || r.Start < 0 || r.Start > len(w.Events) {
			return false
		}
		for _, s := range r.Steps {
			if s.Result != nil && !s.Result.valid() {
				return false
			}
			switch s.Mode {
			case "words":
			case "read", "ink", "listen":
				if len(s.Text) != 3 || !kanaText.MatchString(s.Text) {
					return false
				}
			case "teach", "join":
				if !kanaText.MatchString(s.Text) {
					return false
				}
			default:
				return false
			}
			for _, c := range s.Options {
				if !kanaText.MatchString(c) || len(c) != 3 {
					return false
				}
			}
		}
	}
	return true
}

var unitKey = regexp.MustCompile(`^([0-9]|[12][0-9]|3[0-5])$`)
var kanaKey = regexp.MustCompile(`^([0-9]|1[0-9]|20)$`)
var drillKey = regexp.MustCompile(`^(read-([0-9]|1[01])|audio-[0-9]{7}|N[2-5]-vocab-id:[a-z0-9]+)$`)
