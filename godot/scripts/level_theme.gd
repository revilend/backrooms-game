extends RefCounted
## 31 ta bekatning mavzu jadvali — qiymatlar JS `LEVEL_THEMES` dan olindi
## (fog, hemiSky, hemiGnd, hemiInt, fogDens, speedMult). Teksturalar
## o'rniga ranglar ishlatiladi; assetlar qo'shilganda ranglar tekstura bilan
## almashtiriladi.

const ORDER := [
	"level0", "levelmanila", "level1", "level2", "level3", "level4", "level5",
	"level6", "level7", "level8", "level61", "level9", "level10", "level11",
	"level14", "level15", "level22", "level33", "level36", "level37", "level46",
	"level188", "level974", "levelmirror", "levelrun", "levelfun", "level94",
	"levelend", "levelshady", "level922", "level3999"
]

const PROPS_LOBBY := ["locker", "shelf", "cabinet", "bench", "crate"]
const PROPS_WAREHOUSE := ["shelf", "crate", "cabinet", "pipe", "generator"]
const PROPS_PIPES := ["pipe", "valve", "tank", "crate"]
const PROPS_OFFICE := ["desk", "chair", "cabinet", "whiteboard", "crate"]
const PROPS_HOTEL := ["luggage", "bench", "table", "chandelier"]
const PROPS_CAVE := ["rock", "stalactite", "crate"]
const PROPS_POOL := ["float", "pool_ladder", "bench", "plant"]
const PROPS_CITY := ["streetlamp", "bench", "kiosk", "sign"]
const PROPS_MALL := ["bench", "plant", "kiosk", "shop_sign"]
const PROPS_SNACK := ["vending_machine", "table", "chair", "snack_shelf"]
const PROPS_DREAM := ["tree", "flower", "pillar"]
const PROPS_DESERT := ["palm", "tent", "crate"]
const PROPS_KITTY := ["cat_tree", "couch", "lamp", "cat_bowl"]
const PROPS_ARCADE := ["arcade_machine", "vending_machine", "neon_sign"]
const PROPS_LIBRARY := ["bookshelf", "ladder", "table"]
const PROPS_MANILA := ["crate", "cabinet", "folder"]
const PROPS_MIRROR := ["mirror_panel", "pillar"]

const THEMES := {
	"level0": {
		"name": "Level 0", "title": "LEVEL 0: THE LOBBY",
		"fog": "#4b462e", "sky": "#f2eed6", "ground": "#9c8b5e",
		"hemi": 0.56, "fog_density": 0.036, "speed_mult": 1.0,
		"cell": 4.2, "wall_h": 3.8, "grid": 33,
		"collectibles": 8, "collectible": "key", "props": PROPS_LOBBY
	},
	"levelmanila": {
		"name": "Manila Room", "title": "THE MANILA ROOM",
		"fog": "#3b2f1e", "sky": "#fef08a", "ground": "#451a03",
		"hemi": 0.62, "fog_density": 0.025, "speed_mult": 1.05,
		"cell": 8.0, "wall_h": 4.0, "grid": 19,
		"collectibles": 8, "collectible": "key", "props": PROPS_MANILA
	},
	"level1": {
		"name": "Level 1", "title": "LEVEL 1: HABITABLE ZONE",
		"fog": "#1b2028", "sky": "#c2d0de", "ground": "#353b42",
		"hemi": 0.52, "fog_density": 0.044, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 4.4, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_WAREHOUSE
	},
	"level2": {
		"name": "Level 2", "title": "LEVEL 2: PIPE DREAMS",
		"fog": "#1c1510", "sky": "#d9b382", "ground": "#3b2c20",
		"hemi": 0.48, "fog_density": 0.048, "speed_mult": 1.18,
		"cell": 4.2, "wall_h": 4.6, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_PIPES
	},
	"level3": {
		"name": "Level 3", "title": "LEVEL 3: ELECTRICAL STATION",
		"fog": "#18110e", "sky": "#cbd5e1", "ground": "#3b1f16",
		"hemi": 0.44, "fog_density": 0.044, "speed_mult": 1.2,
		"cell": 4.2, "wall_h": 5.0, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_WAREHOUSE
	},
	"level4": {
		"name": "Level 4", "title": "LEVEL 4: ABANDONED OFFICE",
		"fog": "#9aa4b2", "sky": "#f8fafc", "ground": "#64748b",
		"hemi": 0.86, "fog_density": 0.022, "speed_mult": 1.0,
		"cell": 4.2, "wall_h": 3.6, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_OFFICE
	},
	"level5": {
		"name": "Level 5", "title": "LEVEL 5: TERROR HOTEL",
		"fog": "#24100d", "sky": "#fde68a", "ground": "#450a0a",
		"hemi": 0.56, "fog_density": 0.036, "speed_mult": 1.15,
		"cell": 8.0, "wall_h": 4.6, "grid": 19,
		"collectibles": 5, "collectible": "key", "props": PROPS_HOTEL
	},
	"level6": {
		"name": "Level 6", "title": "LEVEL 6: LIGHTS OUT",
		"fog": "#020203", "sky": "#1e293b", "ground": "#020617",
		"hemi": 0.06, "fog_density": 0.088, "speed_mult": 1.2,
		"cell": 8.0, "wall_h": 4.4, "grid": 19,
		"collectibles": 6, "collectible": "key", "props": PROPS_CAVE,
		"lamp_every": 9, "light_energy": 0.45
	},
	"level7": {
		"name": "Level 7", "title": "LEVEL 7: THALASSOPHOBIA",
		"fog": "#04121d", "sky": "#38bdf8", "ground": "#020617",
		"hemi": 0.24, "fog_density": 0.038, "speed_mult": 1.18,
		"cell": 4.2, "wall_h": 4.6, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_POOL,
		"water": 1.9, "lamp_every": 4
	},
	"level8": {
		"name": "Level 8", "title": "LEVEL 8: CAVE SYSTEM",
		"fog": "#090710", "sky": "#8b5cf6", "ground": "#09090b",
		"hemi": 0.14, "fog_density": 0.056, "speed_mult": 1.22,
		"cell": 6.2, "wall_h": 5.4, "grid": 21,
		"collectibles": 7, "collectible": "key", "props": PROPS_CAVE,
		"lamp_every": 5, "light_energy": 0.8, "open_sky": true
	},
	"level61": {
		"name": "Level 6.1", "title": "LEVEL 6.1: THE SNACKROOMS",
		"fog": "#1e1429", "sky": "#fce7f3", "ground": "#4c1d95",
		"hemi": 0.88, "fog_density": 0.014, "speed_mult": 1.0,
		"cell": 4.2, "wall_h": 3.8, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_SNACK
	},
	"level9": {
		"name": "Level 9", "title": "LEVEL 9: DARKENED SUBURBS",
		"fog": "#070911", "sky": "#334155", "ground": "#0f172a",
		"hemi": 0.34, "fog_density": 0.028, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 4.0, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_CITY,
		"open_sky": true
	},
	"level10": {
		"name": "Level 10", "title": "LEVEL 10: THE BUMPER CROP",
		"fog": "#8f5641", "sky": "#fdba74", "ground": "#713f12",
		"hemi": 0.92, "fog_density": 0.0052, "speed_mult": 1.0,
		"cell": 4.2, "wall_h": 3.4, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_DESERT,
		"open_sky": true
	},
	"level11": {
		"name": "Level 11", "title": "LEVEL 11: THE ENDLESS CITY",
		"fog": "#94a3b8", "sky": "#e2e8f0", "ground": "#475569",
		"hemi": 0.86, "fog_density": 0.0068, "speed_mult": 1.12,
		"cell": 4.2, "wall_h": 6.0, "grid": 29,
		"collectibles": 8, "collectible": "key", "props": PROPS_CITY,
		"open_sky": true
	},
	"level14": {
		"name": "Level 14", "title": "LEVEL 14: PARADISE",
		"fog": "#260508", "sky": "#f87171", "ground": "#1c0407",
		"hemi": 0.24, "fog_density": 0.044, "speed_mult": 1.15,
		"cell": 8.0, "wall_h": 5.0, "grid": 21,
		"collectibles": 5, "collectible": "beacon", "props": PROPS_DREAM,
		"open_sky": true
	},
	"level15": {
		"name": "Level 15", "title": "LEVEL 15: FUTURISTIC HALLS",
		"fog": "#082f49", "sky": "#67e8f9", "ground": "#0f172a",
		"hemi": 0.58, "fog_density": 0.028, "speed_mult": 1.2,
		"cell": 8.0, "wall_h": 5.2, "grid": 21,
		"collectibles": 5, "collectible": "core", "props": PROPS_MIRROR
	},
	"level22": {
		"name": "Level 22", "title": "LEVEL 22: ABANDONED GARAGE",
		"fog": "#090b0f", "sky": "#94a3b8", "ground": "#0f172a",
		"hemi": 0.16, "fog_density": 0.045, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 3.6, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_WAREHOUSE,
		"lamp_every": 5, "light_energy": 0.9
	},
	"level33": {
		"name": "Level 33", "title": "LEVEL 33: THE INFINITE MALL",
		"fog": "#112a28", "sky": "#5eead4", "ground": "#134e4a",
		"hemi": 0.54, "fog_density": 0.028, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 4.4, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_MALL
	},
	"level36": {
		"name": "Level 36", "title": "LEVEL 36: TIMELESS AIRPORT",
		"fog": "#172554", "sky": "#93c5fd", "ground": "#1e293b",
		"hemi": 0.58, "fog_density": 0.026, "speed_mult": 1.12,
		"cell": 4.2, "wall_h": 5.6, "grid": 29,
		"collectibles": 8, "collectible": "key", "props": PROPS_CITY
	},
	"level37": {
		"name": "Level 37", "title": "LEVEL 37: DON'T SPLASH",
		"fog": "#204752", "sky": "#daf6fa", "ground": "#2a7a8a",
		"hemi": 0.62, "fog_density": 0.034, "speed_mult": 1.24,
		"cell": 4.2, "wall_h": 4.8, "grid": 27,
		"collectibles": 8, "collectible": "key", "props": PROPS_POOL,
		"water": 1.4
	},
	"level46": {
		"name": "Level 46", "title": "LEVEL 46: ARABIAN DESERT",
		"fog": "#d97706", "sky": "#fef3c7", "ground": "#92400e",
		"hemi": 0.78, "fog_density": 0.018, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 3.6, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_DESERT,
		"open_sky": true
	},
	"level188": {
		"name": "Level 188", "title": "LEVEL 188: COURTYARD OF WINDOWS",
		"fog": "#161b26", "sky": "#94a3b8", "ground": "#1e293b",
		"hemi": 0.38, "fog_density": 0.032, "speed_mult": 1.15,
		"cell": 6.0, "wall_h": 6.0, "grid": 21,
		"collectibles": 8, "collectible": "key", "props": PROPS_MIRROR,
		"open_sky": true, "lamp_every": 4
	},
	"level974": {
		"name": "Level 974", "title": "LEVEL 974: KITTY'S HOUSE",
		"fog": "#fbcfe8", "sky": "#fdf2f8", "ground": "#f472b6",
		"hemi": 0.72, "fog_density": 0.022, "speed_mult": 1.12,
		"cell": 4.2, "wall_h": 3.2, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_KITTY
	},
	"levelmirror": {
		"name": "Level ∞ Mirror", "title": "OYNALAR LABIRINTI",
		"fog": "#090414", "sky": "#c084fc", "ground": "#020617",
		"hemi": 0.34, "fog_density": 0.036, "speed_mult": 1.2,
		"cell": 8.0, "wall_h": 5.0, "grid": 21,
		"collectibles": 8, "collectible": "key", "props": PROPS_MIRROR
	},
	"levelrun": {
		"name": "Level !", "title": "LEVEL !: RUN FOR YOUR LIFE!",
		"fog": "#2b0709", "sky": "#ff6b6b", "ground": "#450a0a",
		"hemi": 0.58, "fog_density": 0.026, "speed_mult": 1.48,
		"cell": 4.2, "wall_h": 4.2, "grid": 25,
		"collectibles": 0, "collectible": "key", "props": [],
		"open_exit": true, "monster_speed": 1.45
	},
	"levelfun": {
		"name": "Level Fun =)", "title": "LEVEL FUN =) • TUG'ILGAN KUN",
		"fog": "#3b2c1a", "sky": "#fef3c7", "ground": "#92400e",
		"hemi": 0.64, "fog_density": 0.028, "speed_mult": 1.18,
		"cell": 4.2, "wall_h": 4.0, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_ARCADE
	},
	"level94": {
		"name": "Level 94", "title": "LEVEL 94: DREAMCORE (MOTION)",
		"fog": "#87ceeb", "sky": "#e0f7ff", "ground": "#4ca64c",
		"hemi": 0.92, "fog_density": 0.0046, "speed_mult": 1.18,
		"cell": 6.0, "wall_h": 4.0, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_DREAM,
		"open_sky": true
	},
	"levelend": {
		"name": "The End", "title": "THE END — KUTUBXONA",
		"fog": "#261a12", "sky": "#fef3c7", "ground": "#451a03",
		"hemi": 0.62, "fog_density": 0.026, "speed_mult": 1.15,
		"cell": 4.2, "wall_h": 5.0, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_LIBRARY
	},
	"levelshady": {
		"name": "TH3 SH4DY GR3Y", "title": "TH3 SH4DY GR3Y",
		"fog": "#18181b", "sky": "#a1a1aa", "ground": "#09090b",
		"hemi": 0.18, "fog_density": 0.052, "speed_mult": 1.22,
		"cell": 8.0, "wall_h": 4.4, "grid": 21,
		"collectibles": 8, "collectible": "key", "props": PROPS_CAVE,
		"lamp_every": 6, "light_energy": 0.7
	},
	"level922": {
		"name": "Level 9223372036854775807", "title": "LEVEL 9223372036854775807",
		"fog": "#16181c", "sky": "#d4d8de", "ground": "#262930",
		"hemi": 0.72, "fog_density": 0.022, "speed_mult": 1.0,
		"cell": 4.2, "wall_h": 4.4, "grid": 23,
		"collectibles": 8, "collectible": "key", "props": PROPS_MIRROR
	},
	"level3999": {
		"name": "Level 3999", "title": "LEVEL 3999: THE TRUE ENDING",
		"fog": "#0f172a", "sky": "#38bdf8", "ground": "#312e81",
		"hemi": 0.65, "fog_density": 0.022, "speed_mult": 1.2,
		"cell": 4.2, "wall_h": 4.4, "grid": 25,
		"collectibles": 8, "collectible": "key", "props": PROPS_ARCADE
	}
}


## "37", "level37", "Level 37", "mirror", "manila" kabi kirishlarni
## kanonik id ga keltiradi.
static func normalize(raw: String) -> String:
	var key := raw.strip_edges()
	if key.is_empty():
		return "level0"
	if THEMES.has(key):
		return key
	var lower := key.to_lower()
	if THEMES.has(lower):
		return lower
	if THEMES.has("level" + lower):
		return "level" + lower
	for id in THEMES.keys():
		var theme: Dictionary = THEMES[id]
		if String(theme.get("name", "")).to_lower() == lower:
			return id
	return "level0"


## Boshqa bosqichda qo'shilgan mexanikalar: zinapoyalar, ventilyatsiya
## tunnellari, E bilan yoqiladigan tugunlar va yeg'ib olinadigan buyumlar.
const FEATURES := {
	"level5": {"stairs": true},
	"level1": {"vents": true},
	"level3": {"vents": true},
	"level6": {"vents": true, "almond": 1, "battery": 1},
	"level8": {"vents": true, "almond": 1},
	"level22": {"vents": true, "almond": 3},
	"level33": {"vents": true},
	"levelshady": {"vents": true, "battery": 1},
	"level922": {"vents": true},
	"level14": {"collectible_mode": "interact", "almond": 2},
	"level15": {"collectible_mode": "interact", "battery": 2},
	"levelfun": {"battery": 3, "almond": 3},
	"level61": {"battery": 3, "almond": 3}
}


## Bekatga qarab mahluq turi (qolganlarida bacteria).
const MONSTER_BY_LEVEL := {
	"level5": "smiler",
	"level6": "skinstealer",
	"level9": "wolf",
	"level22": "skinstealer",
	"level37": "smiler",
	"level94": "smiler",
	"level188": "skinstealer",
	"level3999": "smiler",
	"levelend": "skinstealer",
	"levelfun": "smiler",
	"levelrun": "wolf",
	"levelshady": "wolf"
}


static func get_theme(raw: String) -> Dictionary:
	var id := normalize(raw)
	var theme: Dictionary = THEMES[id].duplicate(true)
	theme["id"] = id
	theme["almond"] = int(theme.get("almond", 2))
	theme["battery"] = int(theme.get("battery", 2))
	theme["collectible_mode"] = String(theme.get("collectible_mode", "pickup"))
	theme["monster"] = String(MONSTER_BY_LEVEL.get(id, theme.get("monster", "bacteria")))
	var extra: Dictionary = FEATURES.get(id, {})
	for key in extra.keys():
		theme[key] = extra[key]
	return theme
