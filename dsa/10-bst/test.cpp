// Plain asserts, no test library needed. The BST against std::map on random puts and removes (checking
// symmetric order and every stored size after each step), the lesson's own tree, and the degenerate case.
#include <cassert>
#include <iterator>
#include <map>
#include <random>
#include <stdexcept>
#include <string>
#include <vector>
#include "BST.h"

using V = std::vector<int>;

int main() {
    // empty tree: lookups fail cleanly, min/max/delete_min refuse instead of crashing
    BST<int, std::string> e;
    assert(e.empty() && e.size() == 0 && e.height() == -1 && !e.get(5) && e.rank(5) == 0);
    bool threw = false;
    try { (void)e.min(); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);
    threw = false;
    try { e.delete_min(); } catch (const std::out_of_range&) { threw = true; }
    assert(threw);
    e.remove(5);  // removing a missing key changes nothing
    assert(e.empty());

    // the lesson's tree
    BST<int, std::string> t;
    for (int k : {47, 23, 71, 12, 35, 60, 88, 30, 41, 66}) t.put(k, "book " + std::to_string(k));
    assert(t.check() && t.size() == 10 && t.height() == 3);
    assert(*t.get(41) == "book 41" && !t.get(38));
    assert(t.min() == 12 && t.max() == 88);
    assert(t.rank(41) == 4 && t.rank(12) == 0 && t.rank(88) == 9 && t.rank(38) == 4);
    assert((t.inorder() == V{12, 23, 30, 35, 41, 47, 60, 66, 71, 88}));
    assert((t.preorder() == V{47, 23, 12, 35, 30, 41, 71, 60, 66, 88}));
    assert((t.postorder() == V{12, 30, 41, 35, 23, 66, 60, 88, 71, 47}));
    t.put(41, "new edition");  // an existing key: only the value changes
    assert(t.size() == 10 && *t.get(41) == "new edition");
    t.put(38, "x");            // a new key hangs on the null left link of 41
    assert(t.height() == 4 && t.check());
    t.remove(38);

    // Hibbard deletion, the three cases
    t.remove(30);  // leaf
    assert((t.preorder() == V{47, 23, 12, 35, 41, 71, 60, 66, 88}) && t.check());
    t.remove(60);  // one child: 66 moves up
    assert((t.preorder() == V{47, 23, 12, 35, 41, 71, 66, 88}) && t.check());
    t.remove(47);  // two children: the successor 66 takes the root's place
    assert((t.preorder() == V{66, 23, 12, 35, 41, 71, 88}) && t.check());
    t.delete_min();
    assert(t.min() == 23 && t.size() == 6 && t.check());

    // random puts and removes agree with std::map, and the tree stays valid after every step
    std::mt19937 rng(10);
    for (int round = 0; round < 100; ++round) {
        BST<int, int> b;
        std::map<int, int> ref;
        for (int op = 0; op < 200; ++op) {
            int k = (int)(rng() % 60);
            int what = (int)(rng() % 4);
            if (what < 2) { b.put(k, op); ref[k] = op; }
            else if (what == 2) { b.remove(k); ref.erase(k); }
            else if (!ref.empty()) { b.delete_min(); ref.erase(ref.begin()); }
            assert(b.check() && b.size() == (int)ref.size());
            auto it = ref.find(k);
            assert(b.get(k).has_value() == (it != ref.end()));
            if (it != ref.end()) assert(*b.get(k) == it->second);
            assert(b.rank(k) == (int)std::distance(ref.begin(), ref.lower_bound(k)));
            if (!ref.empty()) assert(b.min() == ref.begin()->first && b.max() == ref.rbegin()->first);
        }
        V keys;
        for (auto& [k, v] : ref) keys.push_back(k);
        assert(b.inorder() == keys);
    }

    // sorted input makes a path: height N - 1
    BST<int, int> path;
    for (int k = 1; k <= 100; ++k) path.put(k, k);
    assert(path.height() == 99 && path.check());
    return 0;
}
