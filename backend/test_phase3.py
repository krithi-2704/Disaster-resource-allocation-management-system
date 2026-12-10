# test_phase3.py - Playground and Validation for Phase 1, 2, & 3 integration

from structures import (
    RequestHistoryList, ActionStack, PendingQueue, 
    AreaBST, InventoryTree, ReliefNetworkGraph, SeveritySorter,
    SearchUtility
)

pending_queue = PendingQueue()
undo_stack = ActionStack()
area_bst = AreaBST()
inventory = InventoryTree()
relief_map = ReliefNetworkGraph()

def setup_environment():
    inventory.add_item("Food Supplies", "MRE Packets", 1000)
    inventory.add_item("Food Supplies", "Water Bottles", 2000)
    inventory.add_item("Medical Supplies", "First Aid Kits", 300)
    inventory.add_item("Warmth", "Blankets", 500)
    
    relief_map.add_edge("Warehouse-HQ", "North Sector A", 15)
    relief_map.add_edge("Warehouse-HQ", "Coastal Village B", 85)
    relief_map.add_edge("Warehouse-HQ", "Downtown Hub", 5)
    relief_map.add_edge("Warehouse-HQ", "Mountain Sector D", 60)

def submit_request_v3(area_name, people, resource, qty):
    print(f"\n--- [SUBMIT EVENT] Field report for {area_name} ---")
    
    history = area_bst.search(area_name)
    if not history:
        print(f"✨ Area '{area_name}' not indexed in BST. Inserting.")
        history = RequestHistoryList(area_name)
        area_bst.insert(history)
        pending_queue.enqueue(history)
    else:
        print(f"ℹ️ Area '{area_name}' already exists. Appending update.")

    distance = relief_map.get_accessibility_score(area_name, start_area="Warehouse-HQ")
    severity_score = SeveritySorter.calculate_severity(people, distance, qty)

    history.add_update(people, resource, qty, severity_score)
    undo_stack.push(history)

    print(f"📊 [METRICS] Distance: {distance}km | Calculated Severity: {severity_score} pts.")
    print(f"✅ Success. Current History: {history.display_history()}")


if __name__ == "__main__":
    print("==================================================")
    print(" DISASTER RESOURCE ENGINE - PHASE 3 SIMULATION")
    print("==================================================")
    
    setup_environment()

    submit_request_v3("North Sector A", 500, "Water Bottles", 1000)
    submit_request_v3("Coastal Village B", 120, "Blankets", 200)
    submit_request_v3("Downtown Hub", 1200, "First Aid Kits", 300)
    submit_request_v3("Mountain Sector D", 250, "MRE Packets", 400)

    temp_list = []
    while not pending_queue.is_empty():
        temp_list.append(pending_queue.dequeue())

    # 1. Linear Search Demonstration
    print("\n🔍 LINEAR SEARCH TEST [O(n)]:")
    idx, found = SearchUtility.linear_search_by_area(temp_list, "Coastal Village B")
    if found:
        print(f"   Located 'Coastal Village B' at index {idx} via Linear Search.")

    # 2. Merge Sort
    print("\n⚡ Running Merge Sort on Administrator Queue by Severity...")
    sorted_requests = SeveritySorter.merge_sort_requests(temp_list)

    print("\n📋 ADMINISTRATOR CRISIS BOARD (Sorted by Severity Descending):")
    for idx, req_ptr in enumerate(sorted_requests):
        latest = req_ptr.get_latest()
        items_desc = ", ".join([f"{it['qty']}x {it['resource']}" for it in latest['items']])
        print(f" {idx + 1}. [{latest['area']}] Severity: {latest['severity_score']} pts | "
              f"Affected: {latest['people']} | Needs: {items_desc}")

    # 3. Binary Search Demonstration
    print("\n🔍 BINARY SEARCH TEST [O(log n)]:")
    alphabetical_list = area_bst.get_all_inorder()
    b_idx, b_found = SearchUtility.binary_search_by_area(alphabetical_list, "Downtown Hub")
    if b_found:
        print(f"   Located 'Downtown Hub' at index {b_idx} via Binary Search.")