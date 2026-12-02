extends CanvasLayer
## Do'kon va personaj tanlash: `Tab` (yoki `shop` action) bilan ochiladi.
## Tangalar `GameState.coins`, xaridlar `user://zulmat_save.json` ga saqlanadi.

const ITEMS := [
	{"id": "almond", "label": "almond", "price": 50},
	{"id": "battery", "label": "battery", "price": 40}
]

const SKINS_SCRIPT := preload("res://scripts/skins.gd")

var _panel: Control
var _coins_label: Label
var _items_box: VBoxContainer
var _skins_box: VBoxContainer
var _hint: Label


func _ready() -> void:
	layer = 12
	process_mode = Node.PROCESS_MODE_ALWAYS
	_build()
	visible = false
	PauseManager.overlay_changed.connect(_on_overlay_changed)


func _build() -> void:
	var dim := ColorRect.new()
	dim.color = Color(0.01, 0.01, 0.02, 0.78)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(center)

	_panel = PanelContainer.new()
	_panel.custom_minimum_size = Vector2(520, 0)
	center.add_child(_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 22)
	margin.add_theme_constant_override("margin_right", 22)
	margin.add_theme_constant_override("margin_top", 18)
	margin.add_theme_constant_override("margin_bottom", 18)
	_panel.add_child(margin)

	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", 10)
	margin.add_child(column)

	var title := Label.new()
	title.text = Localization.t("shop_title")
	title.add_theme_font_size_override("font_size", 26)
	column.add_child(title)

	_coins_label = Label.new()
	_coins_label.add_theme_font_size_override("font_size", 16)
	_coins_label.add_theme_color_override("font_color", Color(1.0, 0.86, 0.35))
	column.add_child(_coins_label)

	_items_box = VBoxContainer.new()
	_items_box.add_theme_constant_override("separation", 6)
	column.add_child(_items_box)

	var skins_title := Label.new()
	skins_title.text = Localization.t("skins_title")
	skins_title.add_theme_font_size_override("font_size", 20)
	column.add_child(skins_title)

	_skins_box = VBoxContainer.new()
	_skins_box.add_theme_constant_override("separation", 6)
	column.add_child(_skins_box)

	_hint = Label.new()
	_hint.add_theme_font_size_override("font_size", 13)
	_hint.add_theme_color_override("font_color", Color(0.65, 0.7, 0.75))
	column.add_child(_hint)

	var close := Button.new()
	close.text = Localization.t("close")
	close.pressed.connect(toggle)
	column.add_child(close)


## Esc/Tab PauseManager da hal qilinadi — bu yerda faqat ko'rsatish.
func toggle() -> void:
	PauseManager.toggle_shop()


func _on_overlay_changed(kind: String) -> void:
	var should_show := kind == PauseManager.SHOP
	if should_show and not visible:
		_refresh()
	visible = should_show


func _refresh() -> void:
	_coins_label.text = Localization.t("coins") % GameState.coins
	_hint.text = Localization.t("shop_hint")

	# `queue_free()` kechiktiriladi — avval daraxtdan uzamiz, aks holda
	# har xariddan keyin eski qatorlar yangilari bilan birga qolib ketadi.
	for child in _items_box.get_children():
		_items_box.remove_child(child)
		child.queue_free()
	for child in _skins_box.get_children():
		_skins_box.remove_child(child)
		child.queue_free()

	for item in ITEMS:
		var id := String(item["id"])
		var price := int(item["price"])
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		var name_label := Label.new()
		name_label.text = "%s — %d" % [Localization.t("item_" + id), price]
		name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(name_label)
		var buy := Button.new()
		buy.text = Localization.t("buy")
		buy.disabled = GameState.coins < price
		buy.pressed.connect(_buy_item.bind(id, price))
		row.add_child(buy)
		_items_box.add_child(row)

	for skin_id in SKINS_SCRIPT.IDS:
		var id := String(skin_id)
		var price := SKINS_SCRIPT.get_price(id)
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		# skinning aksent rang namunasi (fonar/HUD shu rangda)
		var accent := SKINS_SCRIPT.get_color(id)
		var swatch := ColorRect.new()
		swatch.name = "SkinSwatch_" + id
		swatch.color = accent
		swatch.custom_minimum_size = Vector2(18, 18)
		swatch.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		swatch.tooltip_text = "#" + accent.to_html(false)
		row.add_child(swatch)
		var name_label := Label.new()
		var owned := GameState.has_skin(id)
		var chosen := GameState.player_skin == id
		name_label.text = "%s%s" % [Localization.t(SKINS_SCRIPT.label_key(id)), "" if owned else " — %d" % price]
		name_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.add_child(name_label)
		var button := Button.new()
		if chosen:
			button.text = Localization.t("chosen")
			button.disabled = true
		elif owned:
			button.text = Localization.t("select")
			button.pressed.connect(_select_skin.bind(id))
		else:
			button.text = Localization.t("buy")
			button.disabled = GameState.coins < price
			button.pressed.connect(_buy_skin.bind(id, price))
		row.add_child(button)
		_skins_box.add_child(row)


func _buy_item(id: String, price: int) -> void:
	if not GameState.spend_coins(price):
		GameState.info.emit(Localization.t("no_coins"))
		return
	GameState.add_item(id)
	AudioManager.play_sfx("pickup_item", -6.0)
	_refresh()


func _buy_skin(id: String, price: int) -> void:
	if not GameState.spend_coins(price):
		GameState.info.emit(Localization.t("no_coins"))
		return
	GameState.unlock_skin(id)
	GameState.set_skin(id)
	SaveManager.save_game()
	AudioManager.play_sfx("win", -6.0)
	_refresh()


func _select_skin(id: String) -> void:
	GameState.set_skin(id)
	SaveManager.save_game()
	_refresh()
