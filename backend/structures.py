class LinkedNode:
    """
    Linked list node holding multiple requested resource items.
    items: List of dicts, e.g. [{"resource": "Water Bottles (Pallets)", "qty": 500}, ...]
    """
    def __init__(self, people_affected, items, severity_score=0):
        self.people_affected = int(people_affected)
        self.items = items if isinstance(items, list) else []
        self.severity_score = int(severity_score)
        self.next = None

class RequestHistoryList:
    def __init__(self, area_name):
        self.area_name = str(area_name)
        self.head = None

    def add_update(self, people, items_or_resource, qty_or_severity=None, severity_score=0):
        """
        Accepts both API format (list of dicts) and test script format (individual arguments).
        """
        if isinstance(items_or_resource, list):
            items = items_or_resource
            sev = int(qty_or_severity) if qty_or_severity is not None else 0
        else:
            items = [{"resource": str(items_or_resource), "qty": int(qty_or_severity or 0)}]
            sev = int(severity_score)

        new_node = LinkedNode(people, items, sev)
        new_node.next = self.head
        self.head = new_node

    def revert_latest(self):
        if not self.head:
            return False
        self.head = self.head.next
        return True

    def get_latest(self):
        if not self.head:
            return None
        return {
            "area": self.area_name,
            "people": self.head.people_affected,
            "items": self.head.items,
            "severity_score": getattr(self.head, "severity_score", 0)
        }

    def display_history(self):
        history = []
        current = self.head
        while current:
            items_str = ", ".join([f"{it['qty']}x {it['resource']}" for it in current.items])
            history.append(f"({current.people_affected} affected | {items_str})")
            current = current.next
        return " -> ".join(history) if history else "No History"

class StackNode:
    def __init__(self, data):
        self.data = data
        self.next = None

class ActionStack:
    """Stack used for system action tracking and Undo feature."""
    def __init__(self):
        self.top = None
        self._size = 0

    def push(self, data):
        node = StackNode(data)
        node.next = self.top
        self.top = node
        self._size += 1

    def pop(self):
        if self.is_empty():
            return None
        val = self.top.data
        self.top = self.top.next
        self._size -= 1
        return val

    def is_empty(self):
        return self.top is None

    def size(self):
        return self._size

class ExpressionEvaluatorStack:
    """
    Stack-based expression evaluator for computing priority and severity formulas.
    Satisfies syllabus requirement: 'Applying stack for simple expression handling'.
    """
    @staticmethod
    def evaluate_postfix(expression_str):
        stack = []
        tokens = expression_str.strip().split()
        
        for token in tokens:
            try:
                if '.' in token:
                    stack.append(float(token))
                else:
                    stack.append(int(token))
            except ValueError:
                if len(stack) < 2:
                    raise ValueError("Invalid expression: insufficient operands.")
                val2 = stack.pop()
                val1 = stack.pop()
                
                if token == '+':
                    stack.append(val1 + val2)
                elif token == '-':
                    stack.append(val1 - val2)
                elif token == '*':
                    stack.append(val1 * val2)
                elif token == '/':
                    stack.append(val1 / val2)
                else:
                    raise ValueError(f"Unknown operator: {token}")
                    
        return stack.pop() if stack else 0

class QueueNode:
    def __init__(self, data):
        self.data = data
        self.next = None

class PendingQueue:
    def __init__(self):
        self.front = None
        self.rear = None
        self._size = 0

    def enqueue(self, data):
        node = QueueNode(data)
        if not self.rear:
            self.front = self.rear = node
        else:
            self.rear.next = node
            self.rear = node
        self._size += 1

    def dequeue(self):
        if self.is_empty():
            return None
        temp = self.front
        self.front = self.front.next
        if not self.front:
            self.rear = None
        self._size -= 1
        return temp.data

    def is_empty(self):
        return self.front is None

    def size(self):
        return self._size

class BSTNode:
    def __init__(self, request_history_ptr):
        self.key = request_history_ptr.area_name.lower()
        self.data = request_history_ptr
        self.left = None
        self.right = None

class AreaBST:
    def __init__(self):
        self.root = None

    def insert(self, request_history_ptr):
        node = BSTNode(request_history_ptr)
        if not self.root:
            self.root = node
            return True
        return self._insert_rec(self.root, node)

    def _insert_rec(self, current, node):
        if node.key < current.key:
            if not current.left:
                current.left = node
                return True
            return self._insert_rec(current.left, node)
        elif node.key > current.key:
            if not current.right:
                current.right = node
                return True
            return self._insert_rec(current.right, node)
        return False

    def search(self, area_name):
        return self._search_rec(self.root, str(area_name).lower().strip())

    def _search_rec(self, current, key):
        if not current:
            return None
        if key == current.key:
            return current.data
        elif key < current.key:
            return self._search_rec(current.left, key)
        else:
            return self._search_rec(current.right, key)

    def get_all_inorder(self):
        res = []
        self._inorder(self.root, res)
        return res

    def _inorder(self, node, res):
        if node:
            self._inorder(node.left, res)
            res.append(node.data)
            self._inorder(node.right, res)

class TreeCategoryNode:
    def __init__(self, name, qty=None):
        self.name = str(name)
        self.qty = int(qty) if qty is not None else None
        self.children = []

    def add_child(self, child):
        self.children.append(child)

class InventoryTree:
    def __init__(self):
        self.root = TreeCategoryNode("State Central Depot")

    def find_node(self, current, name):
        if current.name.lower() == str(name).lower().strip():
            return current
        for child in current.children:
            f = self.find_node(child, name)
            if f:
                return f
        return None

    def add_item(self, parent_cat, item_name, qty):
        parent = self.find_node(self.root, parent_cat)
        if not parent:
            parent = TreeCategoryNode(parent_cat)
            self.root.add_child(parent)
        existing = self.find_node(parent, item_name)
        if existing:
            existing.qty = (existing.qty or 0) + int(qty)
        else:
            parent.add_child(TreeCategoryNode(item_name, int(qty)))

    def update_quantity(self, item_name, new_qty):
        node = self.find_node(self.root, item_name)
        if node and node.qty is not None:
            node.qty = max(0, int(new_qty))
            return True
        return False

    def display_inventory(self):
        """Preorder traversal: Root -> children."""
        lines = []
        def _walk(node, depth=0):
            indent = "  " * depth
            qty_str = f" (Qty: {node.qty})" if node.qty is not None else ""
            lines.append(f"{indent}{node.name}{qty_str}")
            for child in node.children:
                _walk(child, depth + 1)
        _walk(self.root)
        return lines

    def postorder(self):
        """Postorder traversal: children -> Root."""
        result = []
        def _walk(node):
            for child in node.children:
                _walk(child)
            result.append(f"{node.name}" + (f" (Qty: {node.qty})" if node.qty is not None else ""))
        _walk(self.root)
        return result

class ReliefNetworkGraph:
    def __init__(self):
        self.vertices = {}
        self.index_to_area = {}
        self.adj_matrix = []
        self.num_vertices = 0

    def add_vertex(self, area):
        if area not in self.vertices:
            self.vertices[area] = self.num_vertices
            self.index_to_area[self.num_vertices] = area
            self.num_vertices += 1
            for r in self.adj_matrix:
                r.append(0)
            self.adj_matrix.append([0] * self.num_vertices)

    def add_edge(self, u, v, w):
        self.add_vertex(u)
        self.add_vertex(v)
        iu = self.vertices[u]
        iv = self.vertices[v]
        self.adj_matrix[iu][iv] = int(w)
        self.adj_matrix[iv][iu] = int(w)

    def get_accessibility_score(self, target_area, start_area="Bengaluru HQ"):
        if target_area not in self.vertices or start_area not in self.vertices:
            return 100
        iu = self.vertices[start_area]
        iv = self.vertices[target_area]
        w = self.adj_matrix[iu][iv]
        return w if w > 0 else 100

    def bfs(self, start_area="Bengaluru HQ"):
        """Breadth-First Search: visit districts level by level from start_area."""
        if start_area not in self.vertices:
            return []
        visited = set()
        queue = [start_area]
        visited.add(start_area)
        order = []
        while queue:
            current = queue.pop(0)
            order.append(current)
            i = self.vertices[current]
            for j in range(self.num_vertices):
                neighbor = self.index_to_area[j]
                if self.adj_matrix[i][j] > 0 and neighbor not in visited:
                    visited.add(neighbor)
                    queue.append(neighbor)
        return order

class SeveritySorter:
    @staticmethod
    def calculate_severity(people, distance, total_items_qty):
        expr = f"{people} 0.5 * {distance} 0.3 * + {total_items_qty} 0.2 * +"
        result = ExpressionEvaluatorStack.evaluate_postfix(expr)
        return int(result)

    @classmethod
    def merge_sort_requests(cls, request_list):
        if len(request_list) <= 1:
            return request_list
        mid = len(request_list) // 2
        left = cls.merge_sort_requests(request_list[:mid])
        right = cls.merge_sort_requests(request_list[mid:])
        return cls._merge(left, right)

    @classmethod
    def _merge(cls, left, right):
        res = []
        i = j = 0
        while i < len(left) and j < len(right):
            sl = left[i].get_latest().get("severity_score", 0) if left[i].get_latest() else 0
            sr = right[j].get_latest().get("severity_score", 0) if right[j].get_latest() else 0
            if sl >= sr:
                res.append(left[i])
                i += 1
            else:
                res.append(right[j])
                j += 1
        res.extend(left[i:])
        res.extend(right[j:])
        return res

class SearchUtility:
    """
    Search algorithms satisfying Phase 3 Course Content:
    - Linear Search: O(n)
    - Binary Search: O(log n)
    """
    @staticmethod
    def linear_search_by_area(request_list, target_area):
        target = str(target_area).strip().lower()
        for idx, req_ptr in enumerate(request_list):
            if req_ptr.area_name.strip().lower() == target:
                return idx, req_ptr
        return -1, None

    @staticmethod
    def binary_search_by_area(sorted_by_name_list, target_area):
        target = str(target_area).strip().lower()
        low = 0
        high = len(sorted_by_name_list) - 1

        while low <= high:
            mid = (low + high) // 2
            mid_name = sorted_by_name_list[mid].area_name.strip().lower()

            if mid_name == target:
                return mid, sorted_by_name_list[mid]
            elif mid_name < target:
                low = mid + 1
            else:
                high = mid - 1
        return -1, None

class GreedyAllocator:
    @classmethod
    def allocate_resources(cls, sorted_requests, inventory_tree):
        plan = []
        for req_ptr in sorted_requests:
            latest = req_ptr.get_latest()
            if not latest:
                continue
            area = latest["area"]
            people = int(latest["people"])
            severity = int(latest["severity_score"])
            items = latest.get("items", [])

            allocated_items = []
            for item in items:
                res_name = item["resource"]
                demanded = int(item["qty"])
                node = inventory_tree.find_node(inventory_tree.root, res_name)

                if not node or node.qty is None or node.qty == 0:
                    allocated = 0
                    status = "DEFICIT (Out of Stock)"
                elif node.qty >= demanded:
                    allocated = demanded
                    node.qty -= demanded
                    status = "FULLY ALLOCATED"
                else:
                    allocated = node.qty
                    node.qty = 0
                    status = "PARTIALLY ALLOCATED"

                allocated_items.append({
                    "resource": res_name,
                    "requested_qty": demanded,
                    "allocated_qty": allocated,
                    "status": status,
                    "remaining_stock": node.qty if node else 0
                })

            plan.append({
                "area": area,
                "people": people,
                "severity_score": severity,
                "items": allocated_items
            })
        return plan