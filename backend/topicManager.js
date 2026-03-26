// ============================================================
//  MNEMO — backend/topicManager.js
//  All topic CRUD operations.
//  Uses Dictionary (DS #10) as primary storage.
//  Depends on: dataStructures.js, forgettingCurve.js
// ============================================================

const TopicManager = {

  // Primary store: Dictionary maps topic id → topic object
  dictionary: null, // Initialised in init()
  _nextId: 1,

  // init() — Called once on startup; also loads persisted state
  init() {
    this.dictionary = new window.DS.Dictionary();
    this._nextId    = 1;
  },

  // _generateId() — Simple auto-increment ID
  _generateId() {
    return 't' + (this._nextId++);
  },

  // addTopic() — Create a new topic and store it
  // Returns the created topic object
  addTopic(name, subject, examDate) {
    const id    = this._generateId();
    const topic = {
      id,
      name:          name.trim(),
      subject:       subject || 'General',
      examDate:      examDate || null,
      retention:     100,          // Starts at full retention
      stability:     1,            // Default stability (hours)
      lastReviewed:  Date.now(),   // Timestamp of last review
      createdAt:     Date.now(),
      reviewCount:   0,
    };
    this.dictionary.set(id, topic);
    return topic;
  },

  // getTopic() — Retrieve a single topic by ID
  getTopic(id) {
    return this.dictionary.get(id) || null;
  },

  // getAllTopics() — Return array of all topics
  getAllTopics() {
    return this.dictionary.values();
  },

  // deleteTopic() — Remove topic from Dictionary  O(1)
  deleteTopic(id) {
    return this.dictionary.delete(id);
  },

  // updateRetention() — Recalculate retention for one topic
  // using the Ebbinghaus formula and update the stored object
  updateRetention(id) {
    const topic = this.getTopic(id);
    if (!topic) return null;
    const hoursAgo    = window.ForgettingCurve.getHoursSince(topic.lastReviewed);
    topic.retention   = window.ForgettingCurve.calculate(hoursAgo, topic.stability);
    this.dictionary.set(id, topic);
    return topic;
  },

  // updateAllRetentions() — Recalculate for every topic
  // Called by the setInterval decay engine every 5 seconds
  updateAllRetentions() {
    const ids = this.dictionary.keys();
    ids.forEach(id => this.updateRetention(id));
  },

  // markReviewed() — Reset retention to 100%, increase stability
  // stability += 0.5 per review, capped at 30 hours
  markReviewed(id) {
    const topic = this.getTopic(id);
    if (!topic) return null;
    topic.retention    = 100;
    topic.stability    = Math.min(30, topic.stability + 0.5);
    topic.lastReviewed = Date.now();
    topic.reviewCount  = (topic.reviewCount || 0) + 1;
    this.dictionary.set(id, topic);
    return topic;
  },

  // getTopicsSortedByPriority() — Returns topics sorted by urgency
  getTopicsSortedByPriority() {
    const topics = this.getAllTopics();
    return topics.slice().sort((a, b) => {
      const pa = window.ForgettingCurve.calculatePriority(
        a.retention, window.ForgettingCurve.getHoursSince(a.lastReviewed), a.examDate
      );
      const pb = window.ForgettingCurve.calculatePriority(
        b.retention, window.ForgettingCurve.getHoursSince(b.lastReviewed), b.examDate
      );
      return pb - pa;
    });
  },

  // serialize() — Convert dictionary to plain object for localStorage
  serialize() {
    const data = {};
    this.dictionary.keys().forEach(id => {
      data[id] = this.dictionary.get(id);
    });
    return { topics: data, nextId: this._nextId };
  },

  // deserialize() — Restore dictionary from plain object
  deserialize(data) {
    if (!data || !data.topics) return;
    this.dictionary = new window.DS.Dictionary();
    Object.keys(data.topics).forEach(id => {
      this.dictionary.set(id, data.topics[id]);
    });
    this._nextId = data.nextId || 1;
  },
};

window.TopicManager = TopicManager;
