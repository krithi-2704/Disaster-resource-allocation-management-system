# test_phase2.py - Playground and Validation for Phase 1 & 2 integration

from structures import (
    RequestHistoryList, ActionStack, PendingQueue, 
    AreaBST, InventoryTree, ReliefNetworkGraph
)

pending_queue = PendingQueue()
undo_stack = ActionStack()
area_bst = AreaBST()
inventory = InventoryTree()
relief_map = ReliefNetworkGraph()

def setup_initial_environment():
    inventory.add_item("Food Supplies", "MRE Packets", 500)
    inventory.add_item("Food Supplies", "Water Bottles", 1500)
    inventory.add_item("Medical Supplies", "First Aid Kits", 250)
    inventory.add_item("Warmth", "Blankets", 400)

    relief_map.add_edge("Warehouse-HQ", "North Sector A", 15)
    relief_map.add_edge("Warehouse-HQ", "Coastal Village B", 85)
    relief_map.add_edge("Warehouse-HQ", "Downtown Hub", 5)

def submit_request(area_name, people, resource, qty):
    print(f"\n--- [SUBMIT EVENT] Field report for {area_name} ---")
    
    history = area_bst.search(area_name)
    if history:
        print(f"ℹ️ Area '{area_name}' already exists in BST index. Appending update node to Linked List.")
    else:
        print(f"✨ Creating new request tracker for '{area_name}' and inserting into BST index.")
        history = RequestHistoryList(area_name)
        area_bst.insert(history)
        pending_queue.enqueue(history)

    history.add_update(people, resource, qty)
    undo_stack.push(history)

    distance = relief_map.get_accessibility_score(area_name, start_area="Warehouse-HQ")
    print(f"🗺️ [MAP METRICS] Area Accessibility Weight: {distance}km from Warehouse HQ.")
    print(f"✅ Success. Current History: {history.display_history()}")


if __name__ == "__main__":
    print("==================================================")
    print(" DISASTER RESOURCE ENGINE - PHASE 2 SIMULATION")
    print("==================================================")
    
    setup_initial_environment()

    print("\n🌲 INITIAL WAREHOUSE INVENTORY TREE (Preorder):")
    for line in inventory.display_inventory():
        print(line)

    print("\n🌲 INVENTORY TREE POSTORDER TRAVERSAL:")
    print(" -> ".join(inventory.postorder()))

    submit_request("North Sector A", 500, "Water Bottles", 1000)
    submit_request("North Sector A", 800, "Water Bottles", 1600)
    submit_request("Coastal Village B", 120, "Blankets", 200)

    print("\n📖 BST ALPHABETICAL AREA DIRECTORY (Inorder Traversal):")
    sorted_areas = area_bst.get_all_inorder()
    for idx, area_ptr in enumerate(sorted_areas):
        latest = area_ptr.get_latest()
        items_desc = ", ".join([f"{it['qty']}x {it['resource']}" for it in latest['items']])
        print(f" {idx + 1}. {area_ptr.area_name} (Latest Needs: {items_desc})")

    print("\n🚚 RELIEF NETWORK GRAPH BFS TRAVERSAL:")
    print(" -> ".join(relief_map.bfs(start_area="Warehouse-HQ")))