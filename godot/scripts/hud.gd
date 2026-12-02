extends CanvasLayer
## Kod bilan qurilgan HUD: maqsad matni, kalitlar, batareya/stamina,
## interaksiya prompti, FPS va toast xabarlari.

var _objective: Label
var _keys: Label
var _items: Label
var _battery: ProgressBar
var _stamina: ProgressBar
var _prompt: Label
var _fps: Label
var _toast: Label

var _toast_timer := 0.0
var _fps_timer := 0.0


func _ready() -> void:
	layer = 5

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_TOP_LEFT)
	margin.position = Vector2(18, 16)
	margin.custom_minimum_size = Vector2(330, 0)
	add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 6)
	margin.add_child(box)

	_objective = Label.new()
	_objective.add_theme_font_size_override("font_size", 16)
	box.add_child(_objective)

	_keys = Label.new()
	_keys.add_theme_font_size_override("font_size", 22)
	_keys.add_theme_color_override("font_color", Color(1.0, 0.85, 0.3))
	box.add_child(_keys)

	_items = Label.new()
	_items.add_theme_font_size_override("font_size", 15)
	_items.add_theme_color_override("font_color", Color(0.85, 0.9, 0.95))
	box.add_child(_items)

	_battery = _make_bar(box, Color(0.95, 0.8, 0.25))
	_stamina = _make_bar(box, Color(0.4, 0.85, 0.5))

	_fps = Label.new()
	_fps.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	_fps.position = Vector2(-90, 12)
	_fps.add_theme_font_size_override("font_size", 12)
	_fps.add_theme_color_override("font_color", Color(0.4, 0.9, 0.5))
	add_child(_fps)

	_prompt = Label.new()
	_prompt.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	_prompt.position = Vector2(-160, -110)
	_prompt.custom_minimum_size = Vector2(320, 0)
	_prompt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_prompt.add_theme_font_size_override("font_size", 18)
	_prompt.add_theme_color_override("font_color", Color(0.95, 0.95, 0.95))
	add_child(_prompt)

	_toast = Label.new()
	_toast.set_anchors_preset(Control.PRESET_CENTER_TOP)
	_toast.position = Vector2(-220, 54)
	_toast.custom_minimum_size = Vector2(440, 0)
	_toast.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_toast.add_theme_font_size_override("font_size", 15)
	_toast.add_theme_color_override("font_color", Color(0.7, 0.9, 1.0))
	add_child(_toast)

	GameState.keys_changed.connect(_on_keys_changed)
	GameState.battery_changed.connect(_on_battery_changed)
	GameState.stamina_changed.connect(_on_stamina_changed)
	GameState.items_changed.connect(_on_items_changed)
	GameState.coins_changed.connect(_on_coins_changed)
	GameState.skin_changed.connect(_on_skin_changed)

	var player := get_tree().get_first_node_in_group("player")
	if player and player.has_signal("prompt_changed"):
		player.prompt_changed.connect(_on_prompt_changed)

	_on_keys_changed(GameState.keys_collected, GameState.keys_total)
	_on_battery_changed(GameState.battery)
	_on_stamina_changed(GameState.stamina)
	_on_items_changed("")
	_on_coins_changed(GameState.coins)
	_apply_skin_accent()


func _make_bar(parent: Node, color: Color) -> ProgressBar:
	var bar := ProgressBar.new()
	bar.custom_minimum_size = Vector2(190, 10)
	bar.show_percentage = false
	var fill := StyleBoxFlat.new()
	fill.bg_color = color
	bar.add_theme_stylebox_override("fill", fill)
	var bg := StyleBoxFlat.new()
	bg.bg_color = Color(1, 1, 1, 0.12)
	bar.add_theme_stylebox_override("background", bg)
	parent.add_child(bar)
	return bar


func _on_keys_changed(collected: int, total: int) -> void:
	_keys.text = "🔑 %d / %d" % [collected, total]
	var base := Localization.t("objective_exit") if collected >= total else Localization.t("objective") % [collected, total]
	_objective.text = ("%s • %s" % [GameState.level_title, base]) if GameState.level_title != "" else base


func _on_battery_changed(value: float) -> void:
	_battery.value = value


func _on_stamina_changed(value: float) -> void:
	_stamina.value = value


func _on_prompt_changed(text: String) -> void:
	_prompt.text = text


func _on_items_changed(_kind: String) -> void:
	_items.text = "🌰 %d   🔋 %d   🪙 %d   [Tab] %s" % [
		int(GameState.inventory.get("almond", 0)),
		int(GameState.inventory.get("battery", 0)),
		GameState.coins,
		Localization.t("shop_title")
	]


func _on_coins_changed(_value: int) -> void:
	_on_items_changed("")


## HUD aksenti tanlangan skin rangiga moslashadi.
func _apply_skin_accent() -> void:
	var accent := GameState.skin_color()
	_keys.add_theme_color_override("font_color", accent)
	_items.add_theme_color_override("font_color", accent.lerp(Color(1, 1, 1), 0.35))
	_prompt.add_theme_color_override("font_color", accent.lerp(Color(1, 1, 1), 0.25))


func _on_skin_changed(_id: String) -> void:
	_apply_skin_accent()


func show_toast(text: String) -> void:
	_toast.text = text
	_toast_timer = 2.6


func _process(delta: float) -> void:
	if _toast_timer > 0.0:
		_toast_timer -= delta
		_toast.modulate.a = clampf(_toast_timer, 0.0, 1.0)
	else:
		_toast.text = ""

	_fps_timer += delta
	if _fps_timer >= 0.5:
		_fps_timer = 0.0
		_fps.text = Localization.t("fps") % int(Engine.get_frames_per_second())
