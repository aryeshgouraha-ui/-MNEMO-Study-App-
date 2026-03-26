// ============================================================
//  MNEMO — backend/reviewEngine.js
//  Manages all review actions using 4 data structures:
//    Stack          — undo history (LIFO)
//    SimpleQueue    — FIFO review order
//    PriorityQueue  — urgency-based order
//    CircularQueue  — rolling window of last 5
//  Depends on: dataStructures.js, topicManager.js,
//              forgettingCurve.js, storageService.js
// ============================================================

const ReviewEngine = {

  // The four queue/stack data structures
  stack:         null, // Stack    — LIFO review history
  simpleQueue:   null, // SimpleQueue — FIFO order
  priorityQueue: null, // PriorityQueue — urgency order
  circularQueue: null, // CircularQueue(5) — rolling last-5

  // init() — Initialise all data structures
  init() {
    this.stack         = new window.DS.Stack();
    this.simpleQueue   = new window.DS.SimpleQueue();
    this.priorityQueue = new window.DS.PriorityQueue();
    this.circularQueue = new window.DS.CircularQueue(5);
  },

  // reviewTopic() — Full review action:
  //   1. Save snapshot to Stack for undo
  //   2. Reset retention to 100%, increase stability
  //   3. Refresh all three queues
  //   4. Save review event to calendar (StorageService)
  reviewTopic(topicId) {
    const topic = window.TopicManager.getTopic(topicId);
    if (!topic) return null;

    // Snapshot before changes (for undo)
    const snapshot = {
      topicId,
      topicName:    topic.name,
      subject:      topic.subject,
      prevRetention: topic.retention,
      prevStability: topic.stability,
      prevLastReviewed: topic.lastReviewed,
      reviewedAt:   Date.now(),
    };

    // Push snapshot to Stack BEFORE modifying topic
    this.stack.push(snapshot);

    // Apply review (marks as reviewed + increases stability)
    const updated = window.TopicManager.markReviewed(topicId);

    // Add to all queue types for display
    this._addToQueues(updated);

    // Record in calendar hash table
    if (window.StorageService) {
      const dateStr = this._getDateString(Date.now());
      window.StorageService.addReviewToCalendar(topic.name, dateStr, snapshot);
    }

    // Persist state
    if (window.StorageService) window.StorageService.saveAppState();

    return updated;
  },

  // undoLastReview() — Pop from Stack and restore previous state
  undoLastReview() {
    const snapshot = this.stack.pop();
    if (!snapshot) return null;

    const topic = window.TopicManager.getTopic(snapshot.topicId);
    if (!topic) return null;

    // Restore previous values
    topic.retention    = snapshot.prevRetention;
    topic.stability    = snapshot.prevStability;
    topic.lastReviewed = snapshot.prevLastReviewed;
    topic.reviewCount  = Math.max(0, (topic.reviewCount || 1) - 1);
    window.TopicManager.dictionary.set(snapshot.topicId, topic);

    if (window.StorageService) window.StorageService.saveAppState();
    return snapshot;
  },

  // rebuildQueues() — Rebuild all three queues from current topic state
  // Called after topics change (add/delete) or on app load
  rebuildQueues() {
    // Reset queues
    this.simpleQueue   = new window.DS.SimpleQueue();
    this.priorityQueue = new window.DS.PriorityQueue();
    this.circularQueue = new window.DS.CircularQueue(5);

    // FIFO queue: oldest topic first
    const allTopics = window.TopicManager.getAllTopics();
    const byCreation = allTopics.slice().sort((a, b) => a.createdAt - b.createdAt);
    byCreation.forEach(t => this.simpleQueue.enqueue(t));

    // Priority queue: highest urgency first
    allTopics.forEach(t => {
      const hoursAgo = window.ForgettingCurve.getHoursSince(t.lastReviewed);
      const priority = window.ForgettingCurve.calculatePriority(t.retention, hoursAgo, t.examDate);
      this.priorityQueue.enqueue(t, priority);
    });

    // Circular queue: 5 most recently reviewed
    const byReview = allTopics.slice().sort((a, b) => b.lastReviewed - a.lastReviewed);
    byReview.slice(0, 5).forEach(t => this._circularEnqueue(t));
  },

  // _addToQueues() — Add a single reviewed topic to all queues
  _addToQueues(topic) {
    const hoursAgo = window.ForgettingCurve.getHoursSince(topic.lastReviewed);
    const priority = window.ForgettingCurve.calculatePriority(
      topic.retention, hoursAgo, topic.examDate
    );
    this.simpleQueue.enqueue(topic);
    this.priorityQueue.enqueue(topic, priority);
    this._circularEnqueue(topic);
  },

  // _circularEnqueue() — Safely enqueue into circular queue
  // (The CircularQueue handles overflow internally)
  _circularEnqueue(topic) {
    if (this.circularQueue.isFull()) {
      this.circularQueue.dequeue();
    }
    this.circularQueue.enqueue(topic);
  },

  // getReviewsByPriority() — Snapshot of priority queue contents
  getReviewsByPriority() {
    // Rebuild priority queue with fresh retention values
    const fresh = new window.DS.PriorityQueue();
    window.TopicManager.getAllTopics().forEach(t => {
      const hoursAgo = window.ForgettingCurve.getHoursSince(t.lastReviewed);
      const priority = window.ForgettingCurve.calculatePriority(t.retention, hoursAgo, t.examDate);
      fresh.enqueue(t, priority);
    });
    return fresh.toArray();
  },

  // getReviewsFIFO() — Topics sorted by creation date (oldest first)
  getReviewsFIFO() {
    const all = window.TopicManager.getAllTopics();
    return all.slice().sort((a, b) => a.createdAt - b.createdAt);
  },

  // getReviewsCircular() — Last N reviewed topics (ring buffer)
  getReviewsCircular() {
    return this.circularQueue.toArray();
  },

  // getStackInfo() — Expose Stack state for Memory Stack tab
  getStackInfo() {
    return {
      peek:    this.stack.peek(),
      size:    this.stack.size(),
      isEmpty: this.stack.isEmpty(),
      all:     this.stack.toArray(),
    };
  },

  // _getDateString() — Format timestamp as YYYY-MM-DD
  _getDateString(ts) {
    const d = new Date(ts);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  },

  // serialize() / deserialize() for localStorage persistence
  serializeStack() {
    return this.stack.toArray();
  },
  deserializeStack(arr) {
    this.stack = new window.DS.Stack();
    if (Array.isArray(arr)) arr.forEach(item => this.stack.push(item));
  },
};

window.ReviewEngine = ReviewEngine;
