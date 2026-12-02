extends CanvasLayer
## Ushlanganda qisqa jumpscare: qizil chaqnash, mahluq nomi va qichqiriq.
## End ekrani shundan keyin ko'rsatiladi (main.gd kutadi).

var _flash: ColorRect
var _label: Label
var _sub: Label


func _ready() -> void:
	layer = 13
	process_mode = Node.PROCESS_MODE_ALWAYS
	visible = false

	_flash = ColorRect.new()
	_flash.color = Color(0.35, 0.0, 0.0, 0.85)
	_flash.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_flash)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(center)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 8)
	center.add_child(box)

	_label = Label.new()
	_label.add_theme_font_size_override("font_size", 56)
	_label.add_theme_color_override("font_color", Color(1.0, 0.12, 0.12))
	_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(_label)

	_sub = Label.new()
	_sub.add_theme_font_size_override("font_size", 20)
	_sub.add_theme_color_override("font_color", Color(1.0, 0.85, 0.85))
	_sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	box.add_child(_sub)


func play(monster_name: String = "") -> void:
	_label.text = Localization.t("caught")
	_sub.text = monster_name
	visible = true
	AudioManager.play_sfx("monster_roar", 2.0)
	AudioManager.play_sfx("no_clip_glitch", -2.0)

	# 3 ta tez chaqnash
	var tween := create_tween()
	tween.set_loops(3)
	tween.tween_property(_flash, "color:a", 0.15, 0.07)
	tween.tween_property(_flash, "color:a", 0.9, 0.07)

	await get_tree().create_timer(1.1).timeout
	visible = false
