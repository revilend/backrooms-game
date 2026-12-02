extends RefCounted
## Mahluq turlari: tezlik, ko'rish masofasi, ushlash masofasi va rang.
## JS'dagi admin-rejim turlari (bacteria / smiler / skin-stealer / wolf).

const IDS := ["bacteria", "smiler", "skinstealer", "wolf"]

const TYPES := {
	"bacteria": {
		"label": "Bacteria", "color": "#8b1a1a",
		"speed": 1.0, "sight": 34.0, "catch": 1.35
	},
	"smiler": {
		"label": "Smiler", "color": "#c9ff64",
		"speed": 0.85, "sight": 44.0, "catch": 1.40
	},
	"skinstealer": {
		"label": "Skin-Stealer", "color": "#d8cfc0",
		"speed": 1.15, "sight": 30.0, "catch": 1.30
	},
	"wolf": {
		"label": "Wolf", "color": "#6f6f76",
		"speed": 1.35, "sight": 38.0, "catch": 1.45
	}
}


static func normalize(id: String) -> String:
	var key := id.to_lower().strip_edges()
	if TYPES.has(key):
		return key
	if key == "skin-stealer" or key == "skinsteler":
		return "skinstealer"
	return "bacteria"


static func get_type(id: String) -> Dictionary:
	return (TYPES[normalize(id)] as Dictionary).duplicate(true)


static func label(id: String) -> String:
	return String(get_type(id).get("label", "Bacteria"))
