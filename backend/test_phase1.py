# test_phase1.py - Playground and Validation for Phase 1

from structures import RequestHistoryList, ActionStack, PendingQueue, ExpressionEvaluatorStack

pending_queue = PendingQueue()
undo_stack = ActionStack()
active_requests = {}

def submit_request(area_name, people, resource, qty):
    print(f"\n--- [SUBMIT EVENT] Field report for {area_name} ---")
    
    if area_name in active_requests:
        print(f"ℹ️ Area '{area_name}' already exists. Appending to its update history chain.")
        history = active_requests[area_name]
    else:
        print(f"✨ Creating new request tracker for '{area_name}'.")
        history = RequestHistoryList(area_name)
        active_requests[area_name] = history
        pending_queue.enqueue(history)

    history.add_update(people, resource, qty)
    undo_stack.push(history)
    print(f"✅ Success. Current History: {history.display_history()}")

def undo_last_action():
    print("\n--- [UNDO EVENT] Reverting last submitted action ---")
    history_to_revert = undo_stack.pop()
    
    if not history_to_revert:
        print("⚠️ Undo Stack is empty. No actions left to revert.")
        return

    success = history_to_revert.revert_latest()
    if success:
        latest = history_to_revert.get_latest()
        if latest is None:
            print(f"🗑️ Rolled back {history_to_revert.area_name}. No more reports left for this area.")
            del active_requests[history_to_revert.area_name]
        else:
            print(f"↩️ Rolled back {history_to_revert.area_name} to previous state.")
            print(f"   Current active status: {history_to_revert.display_history()}")
    else:
        print("❌ Revert failed.")


if __name__ == "__main__":
    print("==================================================")
    print(" DISASTER RESOURCE ENGINE - PHASE 1 SIMULATION")
    print("==================================================")

    print("\n--- [EXPRESSION EVALUATION TEST] ---")
    expr = "500 0.5 * 15 0.3 * + 1000 0.2 * +"
    print(f"Postfix Formula: '{expr}' -> Evaluated Severity: {ExpressionEvaluatorStack.evaluate_postfix(expr)}")

    submit_request("North Sector A", 500, "Water Bottles", 1000)
    submit_request("North Sector A", 800, "Water Bottles", 1600)
    submit_request("Coastal Village B", 120, "Blankets", 200)

    print(f"\n📋 [ADMIN QUEUE SIZE]: {pending_queue.size()} unique areas are waiting for resource decisions.")

    undo_last_action()

    print(f"📋 [ADMIN QUEUE SIZE AFTER UNDO]: {pending_queue.size()} unique areas are waiting.")

    print("\n--- [ADMIN PROCESSING STARTED] ---")
    while not pending_queue.is_empty():
        req_history = pending_queue.dequeue()
        latest_data = req_history.get_latest()
        if latest_data:
            items_desc = ", ".join([f"{it['qty']}x {it['resource']}" for it in latest_data['items']])
            print(f"📦 Processing oldest queue item: {latest_data['area']} | "
                  f"Needs: {items_desc} for {latest_data['people']} affected people.")