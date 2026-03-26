// ============================================================
//  MNEMO — backend/storageService.js
//  Persists app state to localStorage.
//  Uses HashTable (DS #9) to map dates → review events.
//  Depends on: dataStructures.js
// ============================================================

const StorageService = {

  // Primary calendar store: HashTable maps "YYYY-MM-DD" → reviews[]
  hashTable: null,

  // localStorage keys
  KEYS: {
    TOPICS:   'mnemo_topics',
    STACK:    'mnemo_stack',
    CALENDAR: 'mnemo_calendar',
  },

  // init() — Initialise HashTable and load any saved calendar data
  init() {
    this.hashTable = new window.DS.HashTable(31);
    this._loadCalendarFromStorage();
  },

  // ─── Basic localStorage helpers ──────────────────────────

  // saveToLocalStorage() — Serialise and store any data
  saveToLocalStorage(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('MNEMO: Could not save to localStorage:', e);
    }
  },

  // loadFromLocalStorage() — Parse and return stored data
  loadFromLocalStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('MNEMO: Could not load from localStorage:', e);
      return null;
    }
  },

  // ─── Calendar (HashTable-backed) ─────────────────────────

  // addReviewToCalendar() — Store a review event under its date key
  // HashTable key: "YYYY-MM-DD"  value: array of review objects
  addReviewToCalendar(topicName, dateString, reviewSnapshot) {
    const existing = this.hashTable.get(dateString) || [];
    existing.push({
      topicName,
      time:         new Date().toLocaleTimeString(),
      timestamp:    Date.now(),
      snapshot:     reviewSnapshot,
    });
    this.hashTable.set(dateString, existing);
  },

  // getReviewsForDate() — Look up reviews for a specific date
  getReviewsForDate(dateString) {
    return this.hashTable.get(dateString) || [];
  },

  // getAllCalendarData() — Return all date→reviews pairs
  getAllCalendarData() {
    return this.hashTable.entries();
  },

  // getDatesWithReviews() — Return array of date strings that have reviews
  getDatesWithReviews() {
    return this.hashTable.keys();
  },

  // ─── Full App State Persistence ──────────────────────────

  // saveAppState() — Persist topics, stack, and calendar
  saveAppState() {
    // Save topics
    if (window.TopicManager) {
      this.saveToLocalStorage(
        this.KEYS.TOPICS,
        window.TopicManager.serialize()
      );
    }
    // Save review stack
    if (window.ReviewEngine) {
      this.saveToLocalStorage(
        this.KEYS.STACK,
        window.ReviewEngine.serializeStack()
      );
    }
    // Save calendar hash table
    this._saveCalendarToStorage();
  },

  // loadAppState() — Restore full state on app startup
  // Returns true if any saved data was found
  loadAppState() {
    let loaded = false;

    // Load topics into TopicManager
    const topicsData = this.loadFromLocalStorage(this.KEYS.TOPICS);
    if (topicsData && window.TopicManager) {
      window.TopicManager.deserialize(topicsData);
      loaded = true;
    }

    // Load stack into ReviewEngine
    const stackData = this.loadFromLocalStorage(this.KEYS.STACK);
    if (stackData && window.ReviewEngine) {
      window.ReviewEngine.deserializeStack(stackData);
    }

    // Calendar is loaded in init() via _loadCalendarFromStorage
    return loaded;
  },

  // ─── Calendar serialisation helpers ──────────────────────

  // _saveCalendarToStorage() — Serialise HashTable to localStorage
  _saveCalendarToStorage() {
    const entries = this.hashTable.entries();
    const plain   = {};
    entries.forEach(([k, v]) => { plain[k] = v; });
    this.saveToLocalStorage(this.KEYS.CALENDAR, plain);
  },

  // _loadCalendarFromStorage() — Restore HashTable entries from localStorage
  _loadCalendarFromStorage() {
    const plain = this.loadFromLocalStorage(this.KEYS.CALENDAR);
    if (!plain) return;
    Object.keys(plain).forEach(dateStr => {
      this.hashTable.set(dateStr, plain[dateStr]);
    });
  },

  // clearAllData() — Wipe all localStorage (for reset/debug)
  clearAllData() {
    Object.values(this.KEYS).forEach(k => localStorage.removeItem(k));
    this.hashTable = new window.DS.HashTable(31);
  },
};

window.StorageService = StorageService;
