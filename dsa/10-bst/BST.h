// A binary search tree (BST) as a symbol table: key-value pairs with unique keys, kept in symmetric order
// (for every node, smaller keys in its left subtree, larger keys in its right subtree). Every node also
// stores the size of its subtree, so size() and rank() need no counting. Every operation walks one path
// from the root, so it costs O(height): about 1.39 log N for random keys, up to N for sorted keys.
#ifndef BST_H
#define BST_H

#include <algorithm>
#include <optional>
#include <stdexcept>
#include <string>
#include <vector>

template <typename Key, typename Value>
class BST {
public:
    BST() = default;
    BST(const BST&) = delete;             // copying would share nodes; see Week 2 for the Rule of Five
    BST& operator=(const BST&) = delete;
    ~BST() { destroy(root); }

    int size() const { return size(root); }
    bool empty() const { return root == nullptr; }

    // Search: go left if smaller, right if larger, stop at the key or at a null link (not there).
    std::optional<Value> get(const Key& key) const {
        Node* x = root;
        while (x) {
            if (key < x->key) x = x->left;
            else if (x->key < key) x = x->right;
            else return x->value;
        }
        return std::nullopt;  // a null link: the key is not in the tree
    }
    bool contains(const Key& key) const { return get(key).has_value(); }

    // Insert: search for the key; replace its value if found, otherwise hang a new node on the null link.
    void put(const Key& key, const Value& value) { root = put(root, key, value); }

    // Smallest key: go left as long as possible. Largest key: go right.
    const Key& min() const { return min_node(nonempty("min"))->key; }
    const Key& max() const {
        Node* x = nonempty("max");
        while (x->right) x = x->right;
        return x->key;
    }

    // Number of keys smaller than key (its index in sorted order). Each step right adds 1 + size(left).
    int rank(const Key& key) const {
        int r = 0;
        Node* x = root;
        while (x) {
            if (key < x->key) x = x->left;
            else if (x->key < key) { r += 1 + size(x->left); x = x->right; }
            else return r + size(x->left);
        }
        return r;  // not in the tree: still the number of smaller keys
    }

    // Remove the smallest key: replace it by its right child (it has no left child).
    void delete_min() { root = delete_min(nonempty("delete_min")); }

    // Hibbard deletion of any key: 0 children -> null, 1 child -> the child, 2 children -> the successor.
    void remove(const Key& key) { root = remove(root, key); }

    // Edges on the longest path from the root down to a leaf; -1 for an empty tree.
    int height() const { return height(root); }

    // The three depth-first traversals. Inorder gives the keys in sorted order.
    std::vector<Key> inorder() const { std::vector<Key> out; inorder(root, out); return out; }
    std::vector<Key> preorder() const { std::vector<Key> out; preorder(root, out); return out; }
    std::vector<Key> postorder() const { std::vector<Key> out; postorder(root, out); return out; }

    // True if every node is in symmetric order and its stored size is right. Used by the tests.
    bool check() const { return ordered(root, nullptr, nullptr) && sizes_ok(root); }

private:
    struct Node {
        Key key;
        Value value;
        Node* left = nullptr;
        Node* right = nullptr;
        int size = 1;  // nodes in this subtree, including this one
        Node(const Key& k, const Value& v) : key(k), value(v) {}
    };
    Node* root = nullptr;

    static int size(Node* x) { return x ? x->size : 0; }
    static void update(Node* x) { x->size = 1 + size(x->left) + size(x->right); }

    Node* nonempty(const char* what) const {
        if (!root) throw std::out_of_range(std::string(what) + ": empty tree");
        return root;
    }

    // Each call returns the root of its subtree; the caller stores it as its child, then fixes its size.
    static Node* put(Node* x, const Key& key, const Value& value) {
        if (!x) return new Node(key, value);  // the null link where the key belongs
        if (key < x->key) x->left = put(x->left, key, value);
        else if (x->key < key) x->right = put(x->right, key, value);
        else x->value = value;  // the key is already here: only the value changes
        update(x);
        return x;
    }

    static Node* min_node(Node* x) {
        while (x->left) x = x->left;
        return x;
    }

    // Unlinks (but does not free) the minimum of x's subtree; the caller decides what happens to that node.
    static Node* unlink_min(Node* x) {
        if (!x->left) return x->right;
        x->left = unlink_min(x->left);
        update(x);
        return x;
    }

    static Node* delete_min(Node* x) {
        Node* m = min_node(x);
        Node* rest = unlink_min(x);
        delete m;  // C++ has no garbage collector: free the removed node ourselves
        return rest;
    }

    static Node* remove(Node* x, const Key& key) {
        if (!x) return nullptr;  // not in the tree: nothing changes
        if (key < x->key) x->left = remove(x->left, key);
        else if (x->key < key) x->right = remove(x->right, key);
        else {
            Node* t = x;
            if (!t->left) { x = t->right; delete t; return x; }   // 0 children, or only a right child
            if (!t->right) { x = t->left; delete t; return x; }   // only a left child
            x = min_node(t->right);              // 2 children: the successor takes t's place
            x->right = unlink_min(t->right);
            x->left = t->left;
            delete t;
        }
        update(x);
        return x;
    }

    static int height(Node* x) { return x ? 1 + std::max(height(x->left), height(x->right)) : -1; }

    static void inorder(Node* x, std::vector<Key>& out) {
        if (!x) return;
        inorder(x->left, out);
        out.push_back(x->key);  // the node between its subtrees
        inorder(x->right, out);
    }
    static void preorder(Node* x, std::vector<Key>& out) {
        if (!x) return;
        out.push_back(x->key);  // the node first
        preorder(x->left, out);
        preorder(x->right, out);
    }
    static void postorder(Node* x, std::vector<Key>& out) {
        if (!x) return;
        postorder(x->left, out);
        postorder(x->right, out);
        out.push_back(x->key);  // the node last
    }

    // Freeing is a postorder walk: both children must go before the node that links to them.
    static void destroy(Node* x) {
        if (!x) return;
        destroy(x->left);
        destroy(x->right);
        delete x;
    }

    static bool ordered(Node* x, const Key* lo, const Key* hi) {
        if (!x) return true;
        if ((lo && !(*lo < x->key)) || (hi && !(x->key < *hi))) return false;
        return ordered(x->left, lo, &x->key) && ordered(x->right, &x->key, hi);
    }
    static bool sizes_ok(Node* x) {
        if (!x) return true;
        return x->size == 1 + size(x->left) + size(x->right) && sizes_ok(x->left) && sizes_ok(x->right);
    }
};

#endif
