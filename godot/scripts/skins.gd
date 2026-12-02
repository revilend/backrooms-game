extends RefCounted
## Personaj (skin) jadvali: narx va rang. Skinning o'zi model emas —
## o'yinda fonar rangi va HUD aksenti orqali ko'rinadi.

const IDS := ["businessman", "partygoer", "watchman", "smiler"]

const SKINS := {
	"businessman": {"price": 0, "color": "#fff2d6"},
	"partygoer": {"price": 300, "color": "#ff6fb5"},
	"watchman": {"price": 500, "color": "#ffc247"},
	"smiler": {"price": 800, "color": "#b6ff7a"}
}


static func exists(id: String) -> bool:
	return SKINS.has(id)


static func get_price(id: String) -> int:
	var entry: Dictionary = SKINS.get(id, {})
	return int(entry.get("price", 0))


static func get_color(id: String) -> Color:
	var entry: Dictionary = SKINS.get(id, SKINS["businessman"])
	return Color(String(entry.get("color", "#fff2d6")))


static func label_key(id: String) -> String:
	return "skin_" + id
