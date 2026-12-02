extends Node
## Global o'yin holati — JS versiyadagi `state` obyektining ekvivalenti.
## Barcha level, HUD va saqlash tizimi shu yerdan o'qiydi.

signal keys_changed(collected: int, total: int)
signal battery_changed(value: float)
signal stamina_changed(value: float)
signal coins_changed(value: int)
signal died(reason: String)
signal info(text: String)
signal level_finished(level_name: String)

const MAX_KEYS := 8

var current_level: String = "level0"
var keys_collected: int = 0
var keys_total: int = MAX_KEYS
var battery: float = 100.0
var stamina: float = 100.0
var flashlight_on: bool = true
var coins: int = 250
var inventory := {"almond": 0, "battery": 0, "radar": 0}
var completed_levels := {}
var player_skin: String = "businessman"
var language: String = "uz"

var pending_level: String = "level0"
var level_title: String = ""
var collectible_kind: String = "key"
var require_keys: bool = true
var elapsed: float = 0.0
var is_dead: bool = false
var is_paused: bool = false


func _ready() -> void:
	_register_input_map()


## Klaviatura va sensorli boshqaruv uchun InputMap'ni kodda quramiz —
## project.godot ichida InputEvent obyektlarini qo'lda yozishdan ko'ra ishonchli.
func _register_input_map() -> void:
	_add_action("move_forward", [KEY_W, KEY_UP])
	_add_action("move_back", [KEY_S, KEY_DOWN])
	_add_action("move_left", [KEY_A, KEY_LEFT])
	_add_action("move_right", [KEY_D, KEY_RIGHT])
	_add_action("sprint", [KEY_SHIFT])
	_add_action("jump", [KEY_SPACE])
	_add_action("crouch", [KEY_C, KEY_CTRL])
	_add_action("interact", [KEY_E, KEY_F])
	_add_action("flashlight", [KEY_F])
	_add_action("pause", [KEY_ESCAPE])
	_add_action("inventory_1", [KEY_1])
	_add_action("inventory_2", [KEY_2])


func _add_action(action: String, keycodes: Array) -> void:
	if InputMap.has_action(action):
		InputMap.erase_action(action)
	InputMap.add_action(action, 0.2)
	for code in keycodes:
		var ev := InputEventKey.new()
		ev.physical_keycode = code
		InputMap.action_add_event(action, ev)


func reset_run(level_name: String = "level0", total_keys: int = MAX_KEYS, kind: String = "key", title: String = "", needs_keys: bool = true) -> void:
	current_level = level_name
	level_title = title
	collectible_kind = kind
	require_keys = needs_keys
	keys_collected = 0
	keys_total = total_keys
	battery = 100.0
	stamina = 100.0
	flashlight_on = true
	elapsed = 0.0
	is_dead = false
	is_paused = false
	keys_changed.emit(keys_collected, keys_total)
	battery_changed.emit(battery)
	stamina_changed.emit(stamina)


func add_key() -> void:
	if keys_collected >= keys_total:
		return
	keys_collected += 1
	keys_changed.emit(keys_collected, keys_total)
	AudioManager.play_sfx("pickup_item")
	info.emit(Localization.t("pickup_" + collectible_kind) % [keys_collected, keys_total])


func spend_battery(delta: float) -> void:
	if battery <= 0.0:
		return
	battery = max(0.0, battery - delta)
	battery_changed.emit(battery)
	if battery <= 0.0:
		flashlight_on = false
		AudioManager.play_sfx("flashlight_click")


func replace_battery() -> void:
	if int(inventory.get("battery", 0)) <= 0:
		info.emit(Localization.t("no_battery"))
		return
	inventory["battery"] = int(inventory["battery"]) - 1
	battery = 100.0
	battery_changed.emit(battery)
	AudioManager.play_sfx("switch_breaker")
	info.emit(Localization.t("battery_ok"))


func drink_almond() -> void:
	if int(inventory.get("almond", 0)) <= 0:
		info.emit(Localization.t("no_almond"))
		return
	inventory["almond"] = int(inventory["almond"]) - 1
	stamina = 100.0
	stamina_changed.emit(stamina)
	AudioManager.play_sfx("almond_drink")
	info.emit(Localization.t("almond_ok"))


func add_coins(amount: int) -> void:
	coins += amount
	coins_changed.emit(coins)


func kill_player(reason: String = "caught") -> void:
	if is_dead:
		return
	is_dead = true
	AudioManager.play_sfx("monster_roar")
	died.emit(reason)


func finish_level() -> void:
	completed_levels[current_level] = true
	SaveManager.save_game()
	level_finished.emit(current_level)
