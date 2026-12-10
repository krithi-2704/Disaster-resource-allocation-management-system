# test_phase4.py - Full Pipeline Validation (Phases 1 -> 2 -> 3 -> 4)

from structures import (
    RequestHistoryList, ActionStack, PendingQueue, 
    AreaBST, InventoryTree, ReliefNetworkGraph, 
    SeveritySorter, GreedyAllocator
)

pending_queue = PendingQueue()
undo_stack = ActionStack()
area_bst = AreaBST()
inventory = InventoryTree()
relief_map = ReliefNetworkGraph()

def setup_environment():
    inventory.add_item("Food Supplies", "Water Bottles", 1200)
    inventory.add_item("Food Supplies", "MRE Packets", 500)
    inventory.add_item("Medical Supplies", "First Aid Kits", 300)
    inventory.add_item("Warmth", "Blankets", 0)
    
    relief_map.add_edge("Warehouse-HQ", "North Sector A", 15)
    relief_map.add_edge("Warehouse-HQ", "Coastal Village B", 85)
    relief_map.add_edge("Warehouse-HQ", "Downtown Hub", 5)
    relief_map.add_edge("Warehouse-HQ", "Mountain Sector D", 60)

def submit_field_report(area_name, people, resource, qty):
    history = area_bst.search(area_name)
    if not history:
        history = RequestHistoryList(area_name)
        area_bst.insert(history)
        pending_queue.enqueue(history)

    distance = relief_map.get_accessibility_score(area_name, start_area="Warehouse-HQ")
    severity_score = SeveritySorter.calculate_severity(people, distance, qty)
    history.add_update(people, resource, qty, severity_score)
    undo_stack.push(history)

if __name__ == "__main__":
    print("==================================================================")
    print(" DISASTER RESOURCE ENGINE - FULL 4-PHASE INTEGRATION TEST")
    print("==================================================================")
    
    setup_environment()

    print("\n📦 INITIAL WAREHOUSE STOCK:")
    for line in inventory.display_inventory():
        print(line)

    submit_field_report("North Sector A", 500, "Water Bottles", 1000)
    submit_field_report("North Sector A", 800, "Water Bottles", 1600)
    submit_field_report("Coastal Village B", 120, "Blankets", 200)
    submit_field_report("Downtown Hub", 1200, "First Aid Kits", 300)
    submit_field_report("Mountain Sector D", 250, "MRE Packets", 400)

    unprocessed = []
    while not pending_queue.is_empty():
        unprocessed.append(pending_queue.dequeue())

    sorted_requests = SeveritySorter.merge_sort_requests(unprocessed)

    print("\n⚡ PHASE 3 RESULT - SORTED CRISIS QUEUE:")
    for idx, req in enumerate(sorted_requests):
        d = req.get_latest()
        items_desc = ", ".join([f"{it['qty']}x {it['resource']}" for it in d['items']])
        print(f"  {idx + 1}. [{d['area']}] Priority: {d['severity_score']} pts | Needs: {items_desc}")

    print("\n🚚 PHASE 4 RESULT - GREEDY RESOURCE ALLOCATION DISPATCH:")
    allocation_results = GreedyAllocator.allocate_resources(sorted_requests, inventory)

    print("-" * 95)
    print(f"{'AREA':<22} | {'SEVERITY':<8} | {'REQUESTED':<22} | {'ALLOCATED':<10} | {'STATUS'}")
    print("-" * 95)
    for res in allocation_results:
        for item in res["items"]:
            req_str = f"{item['requested_qty']}x {item['resource']}"
            print(f"{res['area']:<22} | {res['severity_score']:<8} | {req_str:<22} | {item['allocated_qty']:<10} | {item['status']}")
    print("-" * 95)

    print("\n📦 FINAL REMAINING WAREHOUSE STOCK AFTER ALLOCATION:")
    for line in inventory.display_inventory():
        print(line)