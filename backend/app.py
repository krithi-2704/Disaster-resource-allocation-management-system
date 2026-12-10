from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict
import hashlib
import json
import os
import traceback
from datetime import datetime

from structures import (
    RequestHistoryList, ActionStack, PendingQueue, 
    AreaBST, InventoryTree, ReliefNetworkGraph, 
    SeveritySorter, GreedyAllocator
)

app = FastAPI(title="Karnataka Disaster Resource Engine API", version="3.5.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data_store.json")

pending_queue = PendingQueue()
undo_stack = ActionStack()
area_bst = AreaBST()
inventory = InventoryTree()
relief_map = ReliefNetworkGraph()

users_db: Dict[str, dict] = {
    "admin@karnataka.gov.in": {
        "name": "State Relief Commissioner",
        "password_hash": hashlib.sha256("admin123".encode()).hexdigest(),
        "role": "admin",
        "badge": "HQ-ADMIN-01"
    },
    "team.kodagu@kndrf.gov.in": {
        "name": "Kodagu Quick Response Unit",
        "password_hash": hashlib.sha256("team123".encode()).hexdigest(),
        "role": "field_team",
        "badge": "KNDRF-TEAM-04"
    }
}

request_decisions: Dict[str, str] = {}
historical_allocations: List[dict] = []

def init_karnataka_graph():
    karnataka_routes = [
        ("Bengaluru Urban", 5), ("Bengaluru Rural", 45), ("Tumakuru", 70),
        ("Mandya", 100), ("Mysuru", 145), ("Chamarajanagar", 185),
        ("Hassan", 180), ("Chikkamagaluru", 240), ("Kodagu (Madikeri)", 255),
        ("Dakshina Kannada (Mangaluru)", 350), ("Udupi", 395),
        ("Uttara Kannada (Karwar)", 520), ("Shivamogga", 300),
        ("Davanagere", 260), ("Chitradurga", 200), ("Ballari", 310),
        ("Vijayanagara (Hosapete)", 330), ("Koppal", 360), ("Gadag", 380),
        ("Dharwad / Hubballi", 410), ("Belagavi", 505), ("Bagalkote", 480),
        ("Vijayapura", 525), ("Kalaburagi", 570), ("Yadgir", 490),
        ("Raichur", 440), ("Bidar", 680), ("Kolar", 70),
        ("Chikkaballapura", 60), ("Ramanagara", 50),
    ]
    for area, dist in karnataka_routes:
        relief_map.add_edge("Bengaluru HQ", area, dist)

def init_default_inventory():
    # 5 Key Categories with Expanded Catalog
    inventory.add_item("Essential Sustenance", "Water Bottles (Pallets)", 2500)
    inventory.add_item("Essential Sustenance", "Ready-to-Eat MRE Packets", 2000)
    inventory.add_item("Essential Sustenance", "Infant Formula & Milk Powder", 600)
    inventory.add_item("Essential Sustenance", "Water Purification Tablets", 1500)
    inventory.add_item("Essential Sustenance", "Dry Grain Bags (Rice/Dal)", 800)
    
    inventory.add_item("Medical & Trauma", "First Aid Trauma Kits", 500)
    inventory.add_item("Medical & Trauma", "Emergency Antibiotics & IV", 450)
    inventory.add_item("Medical & Trauma", "Snake Antivenom Vials", 200)
    inventory.add_item("Medical & Trauma", "Surgical Bandages & Dressing", 750)
    inventory.add_item("Medical & Trauma", "Oxygen Cylinders (Portable)", 120)
    
    inventory.add_item("Shelter & Warmth", "Thermal Blankets", 1500)
    inventory.add_item("Shelter & Warmth", "Waterproof Family Tents", 300)
    inventory.add_item("Shelter & Warmth", "Tarpaulin Sheets", 1000)
    inventory.add_item("Shelter & Warmth", "Emergency Sleeping Mats", 900)
    
    inventory.add_item("Search, Rescue & Power", "Inflatable Rescue Boats", 40)
    inventory.add_item("Search, Rescue & Power", "Life Jackets & Buoys", 400)
    inventory.add_item("Search, Rescue & Power", "Portable Generators (Diesel)", 60)
    inventory.add_item("Search, Rescue & Power", "High-Power Searchlights", 250)
    
    inventory.add_item("Sanitation & Hygiene", "Emergency Hygiene Kits", 1100)
    inventory.add_item("Sanitation & Hygiene", "Chlorine Bleach Disinfectant", 350)

def save_system_state():
    try:
        requests_data = []
        for req in area_bst.get_all_inorder():
            history_chain = []
            curr = req.head
            while curr:
                history_chain.append({
                    "people_affected": curr.people_affected,
                    "items": curr.items,
                    "severity_score": getattr(curr, "severity_score", 0)
                })
                curr = curr.next
            requests_data.append({
                "area_name": req.area_name,
                "history": history_chain,
                "decision": request_decisions.get(req.area_name, "PENDING")
            })

        def serialize_tree(node):
            return {
                "name": node.name,
                "qty": node.qty,
                "children": [serialize_tree(c) for c in node.children]
            }

        data = {
            "requests": requests_data,
            "inventory": serialize_tree(inventory.root),
            "historical_allocations": historical_allocations,
            "users": users_db
        }
        with open(DATA_FILE, "w") as f:
            json.dump(data, f, indent=2)
    except Exception as e:
        print("Save state warning:", e)

def load_system_state():
    global users_db, historical_allocations, request_decisions
    init_karnataka_graph()
    init_default_inventory()

    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r") as f:
                data = json.load(f)
            if "users" in data:
                users_db = data["users"]
            if "historical_allocations" in data:
                historical_allocations = data["historical_allocations"]

            def rebuild_tree(node_dict, parent_node=None):
                if parent_node is None:
                    node_obj = inventory.root
                    node_obj.name = node_dict.get("name", "State Central Depot")
                    node_obj.qty = node_dict.get("qty")
                    node_obj.children = []
                else:
                    from structures import TreeCategoryNode
                    node_obj = TreeCategoryNode(node_dict.get("name", ""), node_dict.get("qty"))
                    parent_node.add_child(node_obj)
                for child in node_dict.get("children", []):
                    rebuild_tree(child, node_obj)

            if "inventory" in data and data["inventory"]:
                rebuild_tree(data["inventory"])

            for r in data.get("requests", []):
                area = r.get("area_name", "").strip()
                if not area:
                    continue
                req_hist = RequestHistoryList(area)
                request_decisions[area] = r.get("decision", "PENDING")
                for node_data in reversed(r.get("history", [])):
                    req_hist.add_update(
                        node_data.get("people_affected", 0),
                        node_data.get("items", []),
                        node_data.get("severity_score", 0)
                    )
                area_bst.insert(req_hist)
                pending_queue.enqueue(req_hist)
        except Exception as e:
            print("Error loading data_store.json:", e)

load_system_state()

# Schemas
class AuthRegister(BaseModel):
    name: str
    email: str
    password: str
    role: str

class AuthLogin(BaseModel):
    email: str
    password: str

class ResourceDemand(BaseModel):
    resource: str
    qty: int

class FieldReportInput(BaseModel):
    area_name: str
    district: Optional[str] = ""
    people_affected: int
    items: List[ResourceDemand]

class DecisionInput(BaseModel):
    area_name: str
    action: str

class RestockInput(BaseModel):
    item_name: str
    new_quantity: int

class AddItemInput(BaseModel):
    category_name: str
    item_name: str
    quantity: int

@app.get("/api/health")
def health_check():
    return {"status": "ONLINE", "server_time": str(datetime.now())}

@app.post("/api/auth/register")
def register_user(user: AuthRegister):
    email = user.email.lower().strip()
    if email in users_db:
        raise HTTPException(status_code=400, detail="User email already exists.")
    users_db[email] = {
        "name": user.name,
        "password_hash": hashlib.sha256(user.password.encode()).hexdigest(),
        "role": user.role,
        "badge": f"KNDRF-{'ADM' if user.role == 'admin' else 'FLD'}-{len(users_db)+1:02d}"
    }
    save_system_state()
    return {"status": "SUCCESS", "user": {"name": user.name, "email": email, "role": user.role, "badge": users_db[email]["badge"]}}

@app.post("/api/auth/login")
def login_user(creds: AuthLogin):
    email = creds.email.lower().strip()
    user = users_db.get(email)
    if not user or user["password_hash"] != hashlib.sha256(creds.password.encode()).hexdigest():
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return {"status": "SUCCESS", "user": {"name": user["name"], "email": email, "role": user["role"], "badge": user["badge"]}}

@app.get("/api/locations")
def get_karnataka_locations():
    return {
        "divisions": [
            {"division": "Bengaluru Division", "districts": ["Bengaluru Urban", "Bengaluru Rural", "Ramanagara", "Tumakuru", "Kolar", "Chikkaballapura", "Chitradurga", "Davanagere", "Shivamogga"]},
            {"division": "Mysuru Division", "districts": ["Mysuru", "Mandya", "Hassan", "Chamarajanagar", "Kodagu (Madikeri)", "Dakshina Kannada (Mangaluru)", "Udupi", "Chikkamagaluru"]},
            {"division": "Belagavi Division", "districts": ["Belagavi", "Dharwad / Hubballi", "Vijayapura", "Bagalkote", "Gadag", "Uttara Kannada (Karwar)", "Haveri"]},
            {"division": "Kalaburagi Division", "districts": ["Kalaburagi", "Ballari", "Vijayanagara (Hosapete)", "Bidar", "Raichur", "Koppal", "Yadgir"]}
        ]
    }

@app.get("/api/inventory")
def get_inventory():
    def serialize_node(node):
        return {"name": node.name, "qty": node.qty, "children": [serialize_node(c) for c in node.children]}
    return {"root": serialize_node(inventory.root)}

# Admin Update/Restock Feature
@app.post("/api/inventory/restock")
def restock_inventory(data: RestockInput):
    success = inventory.update_quantity(data.item_name, data.new_quantity)
    if not success:
        raise HTTPException(status_code=404, detail=f"Item '{data.item_name}' not found in inventory tree.")
    save_system_state()
    return {"status": "SUCCESS", "message": f"Updated stock for '{data.item_name}' to {data.new_quantity} units."}

@app.post("/api/inventory/add_item")
def add_new_inventory_item(data: AddItemInput):
    inventory.add_item(data.category_name, data.item_name, data.quantity)
    save_system_state()
    return {"status": "SUCCESS", "message": f"Added '{data.item_name}' ({data.quantity} units) under {data.category_name}."}

@app.get("/api/requests")
def get_requests():
    all_requests = area_bst.get_all_inorder()
    sorted_requests = SeveritySorter.merge_sort_requests(all_requests)
    result = []
    for req in sorted_requests:
        latest = req.get_latest()
        if latest:
            area = latest["area"]
            result.append({
                "area": area,
                "people": latest["people"],
                "items": latest.get("items", []),
                "severity_score": latest["severity_score"],
                "decision": request_decisions.get(area, "PENDING"),
                "history_summary": req.display_history()
            })
    return {"requests": result, "total_active_areas": len(result), "historical_allocations": historical_allocations}

@app.post("/api/submit")
def submit_field_report(report: FieldReportInput):
    try:
        area = report.area_name.strip()
        if not area:
            raise HTTPException(status_code=400, detail="District must be specified.")
        if report.people_affected <= 0:
            raise HTTPException(status_code=400, detail="People affected must be greater than zero.")
        if not report.items:
            raise HTTPException(status_code=400, detail="Please specify at least one required resource item.")

        items_list = [{"resource": it.resource, "qty": int(it.qty)} for it in report.items if it.qty > 0]
        if not items_list:
            raise HTTPException(status_code=400, detail="Resource quantities must be greater than zero.")

        history = area_bst.search(area)
        is_duplicate = history is not None

        if not is_duplicate:
            history = RequestHistoryList(area)
            area_bst.insert(history)
            pending_queue.enqueue(history)

        total_demand = sum(it["qty"] for it in items_list)
        distance = relief_map.get_accessibility_score(target_area=area, start_area="Bengaluru HQ")
        severity_score = SeveritySorter.calculate_severity(report.people_affected, distance, total_demand)

        history.add_update(report.people_affected, items_list, severity_score)
        undo_stack.push(history)
        request_decisions[area] = "PENDING"

        save_system_state()
        return {
            "status": "SUCCESS", 
            "action": "UPDATED_EXISTING" if is_duplicate else "CREATED_NEW", 
            "area": area, 
            "severity_score": severity_score,
            "total_items": len(items_list)
        }
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/decide")
def update_decision(decision: DecisionInput):
    area = decision.area_name.strip()
    if decision.action not in ["APPROVE", "REJECT"]:
        raise HTTPException(status_code=400, detail="Invalid action.")
    request_decisions[area] = "APPROVED" if decision.action == "APPROVE" else "REJECTED"
    save_system_state()
    return {"message": f"Updated {area} to {request_decisions[area]}"}

@app.post("/api/undo")
def undo_last_field_action():
    if undo_stack.is_empty():
        raise HTTPException(status_code=400, detail="Undo stack is empty.")
    history_to_revert = undo_stack.pop()
    success = history_to_revert.revert_latest()
    if not success:
        raise HTTPException(status_code=500, detail="Failed to revert latest state.")
    save_system_state()
    return {"status": "SUCCESS", "reverted_area": history_to_revert.area_name, "current_active_state": history_to_revert.get_latest()}

@app.post("/api/allocate")
def run_greedy_allocation():
    all_requests = area_bst.get_all_inorder()
    eligible = [r for r in all_requests if request_decisions.get(r.area_name) != "REJECTED"]
    
    if not eligible:
        return {"allocation_plan": [], "message": "No eligible requests to allocate."}

    sorted_requests = SeveritySorter.merge_sort_requests(eligible)
    allocation_plan = GreedyAllocator.allocate_resources(sorted_requests, inventory)

    timestamp = datetime.now().strftime("%d %b %Y, %I:%M %p")
    for area_plan in allocation_plan:
        request_decisions[area_plan["area"]] = "DISPATCHED"
        for item in area_plan["items"]:
            historical_allocations.insert(0, {
                "timestamp": timestamp,
                "area": area_plan["area"],
                "resource": item["resource"],
                "requested_qty": item["requested_qty"],
                "allocated_qty": item["allocated_qty"],
                "status": item["status"],
                "severity_score": area_plan["severity_score"]
            })

    save_system_state()
    return {"status": "ALLOCATION_COMPLETE", "allocation_plan": allocation_plan}
