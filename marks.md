# Marks

A passage is kept if it passes both checks:

1. **Relevant and true.** It is about the material, it is accurate, and the more necessary it is to implementing the algorithm (a step or a data structure), the more it counts. A list of quirks from individual problems counts less.
2. **Answers something specific I asked.** It is a point of confusion or a particular question, not a generic one like "how do I implement Dijkstra". It counts most when I already had some understanding and the answer deepened it.

A sign (not a rule) that learning happened: I ask follow-ups about the reply, back and forth.

## Debug K Stop Flights Solver

### Why popping the minimum is safe

*Context: asked: why does greedy work for shortest paths, and why is Prim different?*

> Assume all edge weights are nonnegative. Let \(u\) be the unvisited vertex with the smallest tentative distance \(d[u]\).
>
> Suppose there were a shorter path to \(u\) that hadn't been discovered yet. That path would have to pass through some unvisited vertex. Since edge weights are nonnegative, the distance to that earlier vertex would be no greater than the distance to \(u\).
>
> That earlier vertex should therefore have been selected first, contradicting the assumption that \(u\) had the smallest tentative distance.

> **The critical property is nonnegative edge weights:** extending a path cannot decrease its cost.

**Why saved:** Necessary to implement Dijkstra correctly, and it answers a *why* question: what makes taking the smallest cost first safe. It names the condition (non-negative edges) that the algorithm depends on.

### When the state needs a second dimension, and why heap rounds aren't layers

*Context: my Cheapest Flights Within K Stops bug*

> **your `stops` variable counts heap-processing rounds, not the number of flights taken to reach a node.** Dijkstra's algorithm doesn't guarantee that nodes popped in the same round have traveled the same number of edges.

> Returning the first time you pop `dst` is valid for ordinary Dijkstra's algorithm, but your additional stop constraint means you must also track how many flights were used to reach that destination.

**Why saved:** Heap rounds are not graph layers, and a second dimension is needed when a path is limited by stops. I got this wrong in my own code, and the reply pinpoints the cause.

### The cost doesn't have to be a sum

*Context: asked: is Swim in Rising Water greedy?*

> | Problem | Path cost | Relaxation |
> |---|---|---|
> | Ordinary Dijkstra | Sum of weights | `dist + weight` |
> | Swim in Rising Water | Maximum elevation | `max(cost, elevation)` |
> | Minimax path | Maximum edge weight | `max(cost, edge_weight)` |

**Why saved:** Answers a specific question I had (what is actually being minimized), and shows that the cost update can be something other than a sum. It deepens what I already knew.

### Dijkstra vs. Prim

> - **Dijkstra:** `new_distance = current_distance + edge_weight`
> - **Prim:** `new_weight = edge_weight`

**Why saved:** Answers a specific confusion I had (why Dijkstra and Prim are both greedy but pick differently). It is a comparison that a basic search on the algorithm would not give me.

### Skipped on purpose

Prim and Kruskal code, edge list vs. adjacency list, the cut property proof, topological sort. Accurate, but about other algorithms.

## Graph Study Plan

### Why the "skip" check is needed

*Context: asked: if the distance is reassigned every time, how can there still be an outdated case?*

> Because **updating `distances[neighbor]` doesn't update entries already sitting in the priority queue.** That's the key distinction.

> - `if distance < distances[neighbor]`: Have we found a better path?
> - `if current_distance > distances[current_node]`: Is this queued entry outdated?

**Why saved:** A step of the implementation that I would forget. It answers a specific confusion I had: the distance was already updated, so why can an outdated entry still appear?

### Stopping at the destination

*Context: asked: do you have to compute all the distances?*

> **If you only need the shortest distance from source `src` to a specific target `dst`, you can stop Dijkstra as soon as `dst` is popped from the min-heap.**
>
> The key is that you stop when you pop the target, not when you first discover it.

**Why saved:** A step of the implementation (when it is safe to stop early). The useful part is the difference between popping the target and first seeing it.

### Skipped on purpose

The study schedule, the problem lists, time estimates and NeetCode 150 advice. Planning, not understanding.

## DFS traversal orders

### Post-order without two stacks

*Context: I pasted the two-stack version and asked whether it is always needed*

> 2. **Modified preorder trick**: Do `root → right → left` preorder traversal, then reverse the result. This gives post-order without 2 stacks.

**Why saved:** Answers a specific question I had (do I always need two stacks), and explains why the two-stack code works: it is a reversed pre-order.

### Which problems each traversal order is for

*Context: I asked for what kinds of problems the order matters*

> - Use **inorder** when the tree has an **ordering property** (BST, sorted output).
> - Use **preorder** when you need to **deal with the parent before the children** (tree building, serialization, copying).
> - Use **postorder** when you need to **deal with the children before the parent** (deletion, DP on trees, evaluation).

**Why saved:** A decision rule I would forget and can reuse on new problems. It turns the order into "what must be known when I process the node".

### Skipped on purpose

The lists of orders for the example tree (a lookup I can regenerate), the BFS use cases, and the definition recap (I had already stated it myself).

## Debugging 2D search matrix

### What you search for is the first index where a condition becomes true

*Context: I asked how to derive the condition from "the smallest number larger than or equal to the start of row i". I noticed I was ending up with the largest index that fails the condition*

> | What you want | Last row where `matrix[row][0] <= target` |
> |---|---|
> | What you actually search | First row where `matrix[row][0] > target` |
> | Why? | Because you can backtrack: `left - 1` is the last valid row |

**Why saved:** Answers a specific confusion I had after I had already seen the standard version. It says what the loop is really searching for and why the answer is one step back. This is the point of the whole chat, where I kept asking until it was clear.

### Why the search range goes one past the end

*Context: I asked why `right = m`, not `m - 1`*

> But by allowing `right = m`, we leave room for the case where:
> - **target is bigger than everything**
> - `left` will go all the way to `m`, and `left - 1 = m - 1` ← the last row ✅

**Why saved:** A detail of the implementation that I got wrong in my own code (the last row was an edge case). It explains the cause, which is that the search range must allow "past the end" as an answer.

### Always `left = mid + 1` and `right = mid`

*Context: I asked if I can always write it this way*

> - Yes, you **can** always use `left = mid + 1` and `right = mid`, as long as:
>   - You use `while left < right`
>   - You know what `left` or `right` means after the loop

**Why saved:** Answers a specific question I had, and gives the two conditions that make one pattern work every time. It lets me stop memorizing variants.

### Stack-based DFS: when to push and pop, and several children

*Context: I guessed when to push and pop for the binary case, and asked what changes with more than two branches*

> **Push**: As long as you're going left  
> **Pop**: When you can’t go left anymore  
> **Then**: Process node, go right

> Why reversed? Because a stack is LIFO (Last In First Out)  
> → You want the **first child to be processed first**, so you **push it last**

**Why saved:** Confirms and corrects my own guess, and answers the "multiple branches" question with the reason for reversing the children.

### What goes in the parameters, the return value and the base case

*Context: I said I always struggle to write recursive DFS and asked what the call returns, what it takes, and whether it recurses on the node or its children*

> | Parameters | Provide the recursive call with everything it needs to do **its own work** (e.g., current node, max value seen so far) |
> |---|---|
> | Return value | Give the **caller** something useful to combine (e.g., counts from children) |

> But “consistent” doesn't always mean it has to be the **same value**, just the same **type or structure** that the rest of the function expects.

**Why saved:** Answers the specific questions I had about designing a recursive DFS, which I asked in a few ways across several messages. It is the same idea as the apples and perimeter mistakes (decide what each call returns).

### Skipped on purpose

- The explanation of "lower_bound with backtracking". It calls the first value `> target` a lower bound, but that is an upper bound, so it conflicts with the usual definition.
- The part that says the condition "must be `> target`", which contradicts itself in the same reply.
- The `left == right` explanation for the rotated array, which is vague.
- The first reply's corrected code, the study-plan questions and the "how long to spend on a problem" question at the end.

## KeyError in DFS

### Don't overwrite the node you are looping over

*Context: I got a KeyError even though I had checked that the key was in the trie*

> The problem is here:
>
> ```python
> for c in cur.children:
>     cur = cur.children[c]
> ```
>
> You are reassigning `cur` inside the loop.

> The key idea is simple: inside a loop over a node's children, never replace the node you're looping from. Use `nxt` or `child` instead.

**Why saved:** A mistake I made, with the cause explained: the loop keeps giving keys from the original node, but I was looking them up in the child. The rule is short and easy to reuse in any tree loop.

### A leading empty string from `split("/")`

*Context: I asked why I get an extra slash at the beginning*

> The extra slash is caused by inserting `""` into the trie from `split("/")`. Fix that at the source.

**Why saved:** A mistake I made, and the reply points to the real cause and not the symptom.

### Skipped on purpose

The defensive version of the DFS that hides the extra slash, and the note that `add` ignores its argument (a code-cleanliness point and not about DFS).
