extends Node3D
## Main — sahnani yig'adi: muhit, Level 0, player, monster, HUD, pauza va yakun ekrani.
## Bu fayl JS versiyadagi `07_controls_and_loop.js` + `05_state_menus_inventory.js`
## ning boshqaruv qismini almashtiradi.

## class_name o'rniga preload ishlatiladi — loyihani birinchi marta import
## qilmasdan ochganda ham skriptlar topiladi.
const BUILDER_SCRIPT := preload("res://scripts/level_builder.gd")
const THEME_SCRIPT := preload("res://scripts/level_theme.gd")
const PLAYER_SCRIPT := preload("res://scripts/player.gd")
const MONSTER_SCRIPT := preload("res://scripts/monster.gd")
const HUD_SCRIPT := preload("res://scripts/hud.gd")
const SHOP_SCRIPT := preload("res://scripts/shop.gd")
const JUMPSCARE_SCRIPT := preload("res://scripts/jumpscare.gd")
const VHS_SCRIPT := preload("res://scripts/vhs.gd")
const MONSTERS_SCRIPT := preload("res://scripts/monsters.gd")

var level
var player
var monster
var hud
var shop
var jumpscare
var vhs

var _pause_layer: CanvasLayer
var _pause_box: VBoxContainer
var _end_layer: CanvasLayer
var _end_title: Label
var _end_sub: Label


func _ready() -> void:
	var level_id := _requested_level()
	var theme := THEME_SCRIPT.get_theme(level_id)
	GameState.reset_run(
		level_id,
		int(theme.get("collectibles", 8)),
		String(theme.get("collectible", "key")),
		String(theme.get("title", level_id)),
		bool(theme.get("open_exit", false))
	)

	level = BUILDER_SCRIPT.new()
	level.theme_id = level_id
	add_child(level)

	player = PLAYER_SCRIPT.new()
	add_child(player)
	player.global_position = level.get_spawn_position()

	monster = MONSTER_SCRIPT.new()
	monster.type_id = String(theme.get("monster", "bacteria"))
	add_child(monster)
	monster.global_position = level.get_monster_spawn()
	monster.speed_mult = float(theme.get("monster_speed", theme.get("speed_mult", 1.0)))

	hud = HUD_SCRIPT.new()
	add_child(hud)

	shop = SHOP_SCRIPT.new()
	add_child(shop)

	vhs = VHS_SCRIPT.new()
	add_child(vhs)

	jumpscare = JUMPSCARE_SCRIPT.new()
	add_child(jumpscare)

	_build_pause_menu()
	_build_end_screen()

	PauseManager.overlay_changed.connect(_on_overlay_changed)
	GameState.died.connect(_on_died)
	GameState.level_finished.connect(_on_level_finished)
	GameState.info.connect(_on_info)

	AudioManager.play_music("level0_lobby")
	AudioManager.play_sfx("no_clip_glitch", -6.0)


## Level id: `--level=37` / `--level=manila` argumentidan yoki
## GameState.pending_level dan olinadi (headless tekshiruv ham shu yo'l bilan).
func _requested_level() -> String:
	for arg in OS.get_cmdline_user_args():
		if arg.begins_with("--level="):
			return THEME_SCRIPT.normalize(arg.substr(8))
	for arg in OS.get_cmdline_args():
		if arg.begins_with("--level="):
			return THEME_SCRIPT.normalize(arg.substr(8))
	return THEME_SCRIPT.normalize(GameState.pending_level)


# --- Pauza menyusi -----------------------------------------------------------

func _build_pause_menu() -> void:
	_pause_layer = CanvasLayer.new()
	_pause_layer.layer = 10
	_pause_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_pause_layer)

	var dim := ColorRect.new()
	dim.color = Color(0.01, 0.01, 0.02, 0.72)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pause_layer.add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_pause_layer.add_child(center)

	_pause_box = VBoxContainer.new()
	_pause_box.add_theme_constant_override("separation", 14)
	center.add_child(_pause_box)

	var title := Label.new()
	title.text = Localization.t("pause")
	title.add_theme_font_size_override("font_size", 34)
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_pause_box.add_child(title)

	_add_button(_pause_box, Localization.t("resume"), PauseManager.close)
	_add_button(_pause_box, Localization.t("restart"), _restart)
	_add_button(_pause_box, Localization.t("menu"), _back_to_menu)

	_pause_layer.visible = false


func _add_button(parent: Node, text: String, callback: Callable) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = Vector2(240, 46)
	b.add_theme_font_size_override("font_size", 18)
	b.pressed.connect(callback)
	parent.add_child(b)
	return b


## Pauza holatini faqat PauseManager boshqaradi — menyu shunchaki
## ko'rsatiladi/yashiriladi, Esc ni o'zi tutmaydi.
func _on_overlay_changed(kind: String) -> void:
	_pause_layer.visible = kind == PauseManager.PAUSE


func _restart() -> void:
	PauseManager.close()
	get_tree().reload_current_scene()


func _back_to_menu() -> void:
	## Phase 0 da alohida menyu sahnasi yo'q — o'yinni qayta yuklaymiz.
	_restart()


# --- Yakun / o'lim ekrani ----------------------------------------------------

func _build_end_screen() -> void:
	_end_layer = CanvasLayer.new()
	_end_layer.layer = 11
	_end_layer.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_end_layer)

	var dim := ColorRect.new()
	dim.color = Color(0.05, 0.0, 0.01, 0.82)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	_end_layer.add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	_end_layer.add_child(center)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 12)
	center.add_child(box)

	_end_title = Label.new()
	_end_title.add_theme_font_size_override("font_size", 42)
	_end_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(_end_title)

	_end_sub = Label.new()
	_end_sub.add_theme_font_size_override("font_size", 18)
	_end_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(_end_sub)

	_add_button(box, Localization.t("restart"), _restart)

	_end_layer.visible = false


func _on_died(_reason: String) -> void:
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	jumpscare.play(MONSTERS_SCRIPT.label(monster.type_id))
	await get_tree().create_timer(1.15).timeout
	if not is_inside_tree():
		return
	_end_title.text = Localization.t("caught")
	_end_title.add_theme_color_override("font_color", Color(0.95, 0.25, 0.25))
	_end_sub.text = ""
	_end_layer.visible = true
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func _on_level_finished(_level_name: String) -> void:
	_end_title.text = Localization.t("win")
	_end_title.add_theme_color_override("font_color", Color(0.4, 0.95, 0.5))
	_end_sub.text = Localization.t("win_sub")
	_end_layer.visible = true
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE


func _on_info(text: String) -> void:
	if hud and hud.has_method("show_toast"):
		hud.show_toast(text)
