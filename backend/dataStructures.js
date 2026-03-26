// ============================================================
//  MNEMO — backend/dataStructures.js
//  All 10 Data Structure classes implemented from scratch.
//  Exposed globally via window.DS for use by other modules.
// ============================================================

// ─────────────────────────────────────────────────────────────
// 1. DSArray  — Dynamic array wrapper
//    Used in: ForgettingCurve.generateDecayCurve()
// ─────────────────────────────────────────────────────────────
class DSArray {
  constructor() {
    this.items = [];
  }
  // add() — Append item to end  O(1)
  add(item) {
    this.items.push(item);
  }
  // get() — Retrieve item at index  O(1)
  get(index) {
    return this.items[index];
  }
  // getAll() — Return a shallow copy  O(n)
  getAll() {
    return [...this.items];
  }
  // size() — Return number of items  O(1)
  size() {
    return this.items.length;
  }
}

// ─────────────────────────────────────────────────────────────
// 2. Stack  — LIFO (Last In, First Out)
//    Used in: ReviewEngine — undo review history
// ─────────────────────────────────────────────────────────────
class Stack {
  constructor() {
    this.items = [];
  }
  // push() — Add to TOP of stack  O(1)
  push(item) {
    this.items.push(item);
  }
  // pop() — Remove and return TOP element  O(1)
  pop() {
    return this.items.length ? this.items.pop() : null;
  }
  // peek() — View TOP without removing  O(1)
  peek() {
    return this.items.length ? this.items[this.items.length - 1] : null;
  }
  // size() — Return count  O(1)
  size() {
    return this.items.length;
  }
  // isEmpty() — True if no elements  O(1)
  isEmpty() {
    return this.items.length === 0;
  }
  // toArray() — Non-destructive copy  O(n)
  toArray() {
    return [...this.items];
  }
}

// ─────────────────────────────────────────────────────────────
// 3. SimpleQueue  — FIFO (First In, First Out)
//    Used in: ReviewEngine — oldest-first review order
// ─────────────────────────────────────────────────────────────
class SimpleQueue {
  constructor() {
    this.items = [];
  }
  // enqueue() — Add to BACK  O(1)
  enqueue(item) {
    this.items.push(item);
  }
  // dequeue() — Remove from FRONT  O(n) due to shift
  dequeue() {
    return this.items.length ? this.items.shift() : null;
  }
  // front() — Peek at FRONT without removing  O(1)
  front() {
    return this.items.length ? this.items[0] : null;
  }
  size()    { return this.items.length; }
  isEmpty() { return this.items.length === 0; }
  toArray() { return [...this.items]; }
}

// ─────────────────────────────────────────────────────────────
// 4. PriorityQueue  — Sorted by priority (higher = served first)
//    Used in: ReviewEngine — urgency-based review order
// ─────────────────────────────────────────────────────────────
class PriorityQueue {
  constructor() {
    this.items = []; // Each entry: { item, priority }
  }
  // enqueue() — Insert in sorted position  O(n)
  enqueue(item, priority) {
    const entry = { item, priority };
    let added = false;
    for (let i = 0; i < this.items.length; i++) {
      if (priority > this.items[i].priority) {
        this.items.splice(i, 0, entry);
        added = true;
        break;
      }
    }
    if (!added) this.items.push(entry);
  }
  // dequeue() — Remove highest priority (front)  O(1)
  dequeue() {
    return this.items.length ? this.items.shift().item : null;
  }
  // front() — Peek at highest priority item  O(1)
  front() {
    return this.items.length ? this.items[0].item : null;
  }
  size()    { return this.items.length; }
  isEmpty() { return this.items.length === 0; }
  toArray() { return this.items.map(e => e.item); }
}

// ─────────────────────────────────────────────────────────────
// 5. CircularQueue  — Fixed-size ring buffer
//    Used in: ReviewEngine — rolling window of last 5 reviews
//    Key: uses modulo arithmetic for wrap-around
// ─────────────────────────────────────────────────────────────
class CircularQueue {
  constructor(maxSize = 5) {
    this.items   = new Array(maxSize).fill(null);
    this.maxSize = maxSize;
    this.front   = -1; // Index of front element
    this.rear    = -1; // Index of rear element
    this.count   = 0;  // Number of active elements
  }
  // isFull() — True when count equals maxSize
  isFull() {
    return this.count === this.maxSize;
  }
  // isEmpty() — True when no elements
  isEmpty() {
    return this.count === 0;
  }
  // enqueue() — Add item; overwrites oldest when full  O(1)
  enqueue(item) {
    if (this.isEmpty()) {
      this.front = 0;
      this.rear  = 0;
    } else if (this.isFull()) {
      // Overwrite: advance front to discard oldest
      this.rear  = (this.rear + 1) % this.maxSize;
      this.front = (this.front + 1) % this.maxSize;
    } else {
      this.rear = (this.rear + 1) % this.maxSize;
      this.count++;
    }
    this.items[this.rear] = item;
    if (!this.isFull()) return; // already incremented above
    // For initial fill
    if (this.count < this.maxSize) this.count++;
  }
  // dequeue() — Remove from front  O(1)
  dequeue() {
    if (this.isEmpty()) return null;
    const item = this.items[this.front];
    this.items[this.front] = null;
    if (this.count === 1) {
      this.front = -1;
      this.rear  = -1;
    } else {
      this.front = (this.front + 1) % this.maxSize;
    }
    this.count--;
    return item;
  }
  // toArray() — Return elements in order from front to rear  O(n)
  toArray() {
    if (this.isEmpty()) return [];
    const result = [];
    for (let i = 0; i < this.count; i++) {
      result.push(this.items[(this.front + i) % this.maxSize]);
    }
    return result;
  }
}

// ─────────────────────────────────────────────────────────────
// 6. SinglyLinkedList  — One-directional chain
//    Used in: NeuralMap — prerequisite chain visualisation
// ─────────────────────────────────────────────────────────────
class SinglyLinkedListNode {
  constructor(data) {
    this.data = data;
    this.next = null;
  }
}

class SinglyLinkedList {
  constructor() {
    this.head = null;
    this.size = 0;
  }
  // append() — Add to END  O(n)
  append(data) {
    const node = new SinglyLinkedListNode(data);
    if (!this.head) { this.head = node; this.size++; return; }
    let curr = this.head;
    while (curr.next) curr = curr.next;
    curr.next = node;
    this.size++;
  }
  // prepend() — Add to BEGINNING  O(1)
  prepend(data) {
    const node = new SinglyLinkedListNode(data);
    node.next  = this.head;
    this.head  = node;
    this.size++;
  }
  // delete() — Remove first node matching data  O(n)
  delete(data) {
    if (!this.head) return;
    if (this.head.data === data) {
      this.head = this.head.next;
      this.size--;
      return;
    }
    let curr = this.head;
    while (curr.next && curr.next.data !== data) curr = curr.next;
    if (curr.next) { curr.next = curr.next.next; this.size--; }
  }
  // toArray() — Convert chain to JS array  O(n)
  toArray() {
    const result = [];
    let curr = this.head;
    while (curr) { result.push(curr.data); curr = curr.next; }
    return result;
  }
}

// ─────────────────────────────────────────────────────────────
// 7. DoublyLinkedList  — Bidirectional chain
//    Used in: NeuralMap — Prev/Next navigator
// ─────────────────────────────────────────────────────────────
class DoublyLinkedListNode {
  constructor(data) {
    this.data = data;
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }
  // append() — Add to END using tail pointer  O(1)
  append(data) {
    const node = new DoublyLinkedListNode(data);
    if (!this.tail) { this.head = this.tail = node; this.size++; return; }
    node.prev      = this.tail;
    this.tail.next = node;
    this.tail      = node;
    this.size++;
  }
  // toArray() — Forward traversal: head → tail  O(n)
  toArray() {
    const result = [];
    let curr = this.head;
    while (curr) { result.push(curr.data); curr = curr.next; }
    return result;
  }
  // toReverseArray() — Backward traversal: tail → head  O(n)
  toReverseArray() {
    const result = [];
    let curr = this.tail;
    while (curr) { result.push(curr.data); curr = curr.prev; }
    return result;
  }
  // getNodeAt() — Get node at specific index  O(n)
  getNodeAt(index) {
    let curr = this.head;
    let i    = 0;
    while (curr) {
      if (i === index) return curr;
      curr = curr.next;
      i++;
    }
    return null;
  }
}

// ─────────────────────────────────────────────────────────────
// 8. BinaryTree  — BST-style: smaller left, larger right
//    Used in: NeuralMap — per-subject topic trees
//    Note: Uses alphabetical comparison for string values
// ─────────────────────────────────────────────────────────────
class BinaryTreeNode {
  constructor(value) {
    this.value = value;
    this.left  = null;
    this.right = null;
  }
}

class BinaryTree {
  constructor() {
    this.root = null;
  }
  // insert() — BST insertion: left if smaller, right if bigger  O(log n) avg
  insert(value) {
    const node = new BinaryTreeNode(value);
    if (!this.root) { this.root = node; return; }
    const insertNode = (current, newNode) => {
      if (newNode.value <= current.value) {
        if (!current.left) current.left = newNode;
        else insertNode(current.left, newNode);
      } else {
        if (!current.right) current.right = newNode;
        else insertNode(current.right, newNode);
      }
    };
    insertNode(this.root, node);
  }
  // inOrderTraversal() — Left → Root → Right (sorted output)  O(n)
  inOrderTraversal(node = this.root, result = []) {
    if (!node) return result;
    this.inOrderTraversal(node.left,  result);
    result.push(node.value);
    this.inOrderTraversal(node.right, result);
    return result;
  }
  // preOrderTraversal() — Root → Left → Right  O(n)
  preOrderTraversal(node = this.root, result = []) {
    if (!node) return result;
    result.push(node.value);
    this.preOrderTraversal(node.left,  result);
    this.preOrderTraversal(node.right, result);
    return result;
  }
  // getAllNodes() — Returns all node values as array  O(n)
  getAllNodes() {
    return this.inOrderTraversal();
  }
}

// ─────────────────────────────────────────────────────────────
// 9. HashTable  — Separate chaining collision resolution
//    Used in: StorageService — date → reviews[] mapping
// ─────────────────────────────────────────────────────────────
class HashTable {
  constructor(size = 31) {
    this.buckets = new Array(size).fill(null).map(() => []);
    this.size    = size;
  }
  // hash() — Polynomial rolling hash on string keys  O(k)
  hash(key) {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash + key.charCodeAt(i) * (i + 1)) % this.size;
    }
    return hash;
  }
  // set() — Store or update key-value pair  O(1) avg
  set(key, value) {
    const idx      = this.hash(key);
    const bucket   = this.buckets[idx];
    const existing = bucket.find(([k]) => k === key);
    if (existing) existing[1] = value;
    else bucket.push([key, value]);
  }
  // get() — Retrieve value by key  O(1) avg
  get(key) {
    const idx   = this.hash(key);
    const found = this.buckets[idx].find(([k]) => k === key);
    return found ? found[1] : undefined;
  }
  // has() — Check if key exists  O(1) avg
  has(key) {
    return this.get(key) !== undefined;
  }
  // keys() — Return all stored keys  O(n)
  keys() {
    return this.buckets.flat().map(([k]) => k);
  }
  // values() — Return all stored values  O(n)
  values() {
    return this.buckets.flat().map(([, v]) => v);
  }
  // entries() — Return all [key, value] pairs  O(n)
  entries() {
    return this.buckets.flat();
  }
}

// ─────────────────────────────────────────────────────────────
// 10. Dictionary  — Plain object key-value store
//     Used in: TopicManager — topic id → topic object
// ─────────────────────────────────────────────────────────────
class Dictionary {
  constructor() {
    this.items = {};
  }
  // set() — Store key-value pair  O(1)
  set(key, value) {
    this.items[key] = value;
  }
  // get() — Retrieve value  O(1)
  get(key) {
    return this.items[key];
  }
  // has() — Check if key exists  O(1)
  has(key) {
    return Object.prototype.hasOwnProperty.call(this.items, key);
  }
  // delete() — Remove entry  O(1)
  delete(key) {
    if (this.has(key)) { delete this.items[key]; return true; }
    return false;
  }
  // keys() — Return all keys  O(n)
  keys() {
    return Object.keys(this.items);
  }
  // values() — Return all values  O(n)
  values() {
    return Object.values(this.items);
  }
  // size() — Return count  O(1)
  size() {
    return Object.keys(this.items).length;
  }
}

// ─────────────────────────────────────────────────────────────
//  Expose all classes globally under window.DS
// ─────────────────────────────────────────────────────────────
window.DS = {
  DSArray,
  Stack,
  SimpleQueue,
  PriorityQueue,
  CircularQueue,
  SinglyLinkedListNode,
  SinglyLinkedList,
  DoublyLinkedListNode,
  DoublyLinkedList,
  BinaryTreeNode,
  BinaryTree,
  HashTable,
  Dictionary,
};
