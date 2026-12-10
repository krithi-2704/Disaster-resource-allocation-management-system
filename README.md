# Disaster Resource Allocation Management System

A disaster response and resource allocation application built with a React frontend (`frontend/src/App.jsx`) and a FastAPI backend (`backend/app.py`, `backend/structures.py`, `backend/data_store.json`).

## Project Structure

- `backend/app.py` — API endpoints for request submission, undo, priority stream retrieval, inventory restocking, and resource allocation
- `backend/structures.py` — Custom data structures and algorithms across 4 phases
- `backend/data_store.json` — Persistent state and location/inventory data
- `backend/test_phase1.py` – `test_phase4.py` — Test scripts for each phase
- `frontend/src/App.jsx` — Dashboard for field submissions, inventory tree view, district filtering, priority table, and greedy allocation

## Architecture Overview (4 Phases)

- **Phase 1 — Linear Data Structures:** Linked list (`RequestHistoryList`) for district update history, stack (`ActionStack`) for undo operations, stack-based postfix severity evaluator (`ExpressionEvaluatorStack`), and queue (`PendingQueue`) for request flow.
- **Phase 2 — Hierarchical & Graph Structures:** Tree (`InventoryTree`) for central depot and item stock, binary search tree (`AreaBST`) for district indexing, and graph with BFS (`ReliefNetworkGraph`) for regional distance/network traversal.
- **Phase 3 — Searching & Sorting:** Linear search ($O(n)$), binary search ($O(\log n)$) on sorted area names, merge sort ($O(n \log n)$) ranking requests by `severity_score` descending, and frontend district filtering.
- **Phase 4 — Greedy Allocation:** Prioritizes high-severity requests and allocates available inventory stock (`GreedyAllocator`), updating warehouse stock and allocation history.
