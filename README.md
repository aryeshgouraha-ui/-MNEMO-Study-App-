# MNEMO — Neural Study System

> A spaced-repetition study tool powered by the Ebbinghaus Forgetting Curve.
> Built with vanilla JS backend + React frontend. **No npm. No install. Just open.**

---

## ⚡ How to Run

```
1. Download / unzip the MNEMO-App folder
2. Open  index.html  in Google Chrome
3. App loads instantly — that's it!
```

> **Use Google Chrome** for best results (Babel CDN works best in Chrome).

---

## 📁 Project Structure

```
MNEMO-App/
├── index.html                  ← Entry point — open this!
├── styles.css                  ← All styling (dark theme)
├── backend/
│   ├── dataStructures.js       ← 10 DS classes
│   ├── forgettingCurve.js      ← Ebbinghaus formula + helpers
│   ├── topicManager.js         ← Topic CRUD (uses Dictionary DS)
│   ├── reviewEngine.js         ← Review logic (Stack + 3 Queues)
│   └── storageService.js       ← localStorage + HashTable calendar
├── frontend/
│   └── app.js                  ← All React components (6 tabs)
├── README.md                   ← This file
└── HOW-TO-RUN.txt              ← Quick start card
```

---

## 🧠 The Science: Ebbinghaus Forgetting Curve

```
R(t) = 100 × e^(-t / S)

  R = Retention percentage (0–100%)
  t = Hours elapsed since last review
  S = Stability factor (increases with repetition)
```

Each time you review a topic:
- Retention resets to **100%**
- Stability increases by **+0.5h** (capped at 30h)
- Topics with exams soon get a **priority bonus**

---

## 📊 Data Structures Used

| # | Class | Where Used | Key Property |
|---|-------|-----------|--------------|
| 1 | **DSArray** | `ForgettingCurve.generateDecayCurve()` | Dynamic array wrapper |
| 2 | **Stack** | `ReviewEngine` — undo history | LIFO: Last In, First Out |
| 3 | **SimpleQueue** | `ReviewEngine` — FIFO review order | FIFO: First In, First Out |
| 4 | **PriorityQueue** | `ReviewEngine` — urgency-sorted order | Higher priority served first |
| 5 | **CircularQueue** | `ReviewEngine` — last 5 reviews | Fixed-size ring buffer |
| 6 | **SinglyLinkedList** | `NeuralMap` — prerequisite chain | One-way linked chain |
| 7 | **DoublyLinkedList** | `NeuralMap` — Prev/Next navigator | Bidirectional chain |
| 8 | **BinaryTree** (BST) | `NeuralMap` — per-subject trees | Left < parent ≤ Right |
| 9 | **HashTable** | `StorageService` — date → reviews | Separate chaining hashing |
| 10 | **Dictionary** | `TopicManager` — topic storage | Object key-value store |

---

## 🗂 App Tabs

### 🧠 Brain Scan
All topics sorted by **priority score** with live retention rings.
Priority = `(100 - retention) × 0.5 + hoursAgo × 10 + examBonus`

### 💉 Inject Topic
Form to add topics with subject, optional exam date.
New topics start at **100% retention, stability = 1h**.

### 📋 Review Queue
Three views of the same topics through different queue lenses:
- **Priority Queue** — most urgent first
- **Simple Queue (FIFO)** — oldest first  
- **Circular Queue** — rolling last 5

### 📦 Memory Stack
Every review is pushed onto a Stack. **Undo** pops the last review.
Live display of `peek()`, `size()`, `isEmpty()`.

### 🗺 Neural Map
- **Binary Search Tree** — one per subject, topics sorted alphabetically
- **Singly Linked List** — prerequisite chain (creation order)
- **Doubly Linked List** — bidirectional Prev/Next navigator
- Use the **⋮ SUBJECTS** button to switch between subject trees

### 📅 Hash Calendar
Monthly calendar backed by a **HashTable**.
Cyan dots mark days with reviews. Click any day to inspect.

---

## 🔧 Technical Notes

- **No npm** — React and Babel loaded via CDN
- **No build step** — Babel transpiles JSX in the browser
- **localStorage** — All data persists between sessions
- **Decay engine** — `setInterval` recalculates retention every 5 seconds
- **Global namespacing** — Backend exposed as `window.DS`, `window.TopicManager`, etc.

---

## 👥 Team Members

| Role | Name |
|------|------|
| Developer | |
| Developer | |
| Presenter | |

---

## 📝 Assignment Notes

All 10 data structure classes are implemented **from scratch** in `backend/dataStructures.js`
with no external libraries. Each class includes complexity annotations (`O(1)`, `O(n)` etc.)
in the source code comments.

The forgetting curve formula `R(t) = 100 × e^(-t/S)` drives all retention calculations
and is live-updated every 5 seconds so decay is visually observable.
