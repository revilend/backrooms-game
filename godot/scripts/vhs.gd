extends CanvasLayer
## VHS post-process overlay: skanline, shovqin va vinyetka.
## `V` tugmasi bilan yoqiladi/o'chadi; o'yin pauzasida ham ishlaydi.

const SHADER_CODE := """
shader_type canvas_item;

uniform float intensity = 0.55;

void fragment() {
	vec2 uv = SCREEN_UV;
	float scan = sin(uv.y * 820.0 + TIME * 9.0) * 0.5 + 0.5;
	float grain = fract(sin(dot(uv * vec2(317.0, 191.0) + TIME * 3.0, vec2(12.9898, 78.233))) * 43758.5453);
	float vign = smoothstep(0.95, 0.30, length(uv - vec2(0.5)));
	float alpha = (scan * 0.10 + grain * 0.07) * intensity * vign;
	vec3 tint = vec3(grain * 0.05, scan * 0.03, grain * 0.06);
	COLOR = vec4(tint, alpha);
}
"""

var enabled := true

var _rect: ColorRect


func _ready() -> void:
	layer = 4  # dunyo ustida, HUD (5) ostida — HUD o'qilishi buzilmaydi
	var shader := Shader.new()
	shader.code = SHADER_CODE
	var mat := ShaderMaterial.new()
	mat.shader = shader

	_rect = ColorRect.new()
	_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
	_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_rect.material = mat
	_rect.color = Color(1, 1, 1, 1)
	add_child(_rect)
	visible = enabled


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("vhs"):
		enabled = not enabled
		visible = enabled
		GameState.info.emit(Localization.t("vhs_on") if enabled else Localization.t("vhs_off"))
		get_viewport().set_input_as_handled()
