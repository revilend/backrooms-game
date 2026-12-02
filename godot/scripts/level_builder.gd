extends Node3D
## Universal level quruvchi: 31 ta bekatning istalganini mavzu jadvalidan
## quradi — labirint, rangli devor/pol/shift, lampalar, yig'iladigan
## buyumlar (kalit/mayoq/yadro), chiqish eshigi, suv, ochiq osmon va
## devorga taqalgan GLB propslar.
##
## JS manbalari: `02_level0_world.js` (LEVEL_THEMES) va
## `04_extra_levels.js` (buildLevel1..buildLevel3999).

signal built(level_id: String)

const THEME_SCRIPT := preload("res://scripts/level_theme.gd")
const EXIT_DOOR_SCRIPT := preload("res://scripts/exit_door.gd")
const INTERACTABLE_SCRIPT := preload("res://scripts/interactable.gd")

var theme_id := "level0"

var _theme: Dictionary = {}
var _cell := 4.2
var _wall_h := 3.8
var _grid := 33

var _walls: Array = []
var _open_cells: Array[Vector2i] = []
var _spawn := Vector3.ZERO
var _exit_pos := Vector3.ZERO
var _monster_spawn := Vector3.ZERO
var _lamp_cells: Array[Vector3] = []
var _room_light: OmniLight3D


func _ready() -> void:
	_theme = THEME_SCRIPT.get_theme(theme_id)
	theme_id = String(_theme.get("id", theme_id))
	_cell = float(_theme.get("cell", 4.2))
	_wall_h = float(_theme.get("wall_h", 3.8))
	_grid = int(_theme.get("grid", 33))
	if _grid % 2 == 0:
		_grid += 1
	if _grid < 9:
		_grid = 9

	_setup_environment()
	_generate_maze()
	_carve_vents()
	_build_geometry()
	_build_colliders()
	_build_vent_ceilings()
	_build_lights()
	_build_stairs()
	_spawn_collectibles()
	_spawn_pickups()
	_build_exit()
	_spawn_props()
	print("[Level] %s qurildi (%dx%d, cell %.1f) | vent=%d zinapoya=%s tugun=%s" % [
		theme_id, _grid, _grid, _cell, _vent_cells.size(),
		str(bool(_theme.get("stairs", false))),
		String(_theme.get("collectible_mode", "pickup"))
	])
	print("[Level] buyumlar: %d ta olinadigan, %d ta tugun" % [_pickup_count, _node_count])
	built.emit(theme_id)


# --- Mavzu ranglari ----------------------------------------------------------

func _col(key: String, fallback: String) -> Color:
	return Color(String(_theme.get(key, fallback)))


func _wall_color() -> Color:
	return _col("fog", "#4b462e").lerp(_col("sky", "#f2eed6"), 0.5)


func _floor_color() -> Color:
	return _col("ground", "#9c8b5e").lerp(_col("fog", "#4b462e"), 0.4)


func _ceil_color() -> Color:
	return _col("fog", "#4b462e").lerp(_col("sky", "#f2eed6"), 0.25)


func _setup_environment() -> void:
	var env := Environment.new()
	var fog := _col("fog", "#4b462e")
	env.background_mode = Environment.BG_COLOR
	env.background_color = fog
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = _col("sky", "#f2eed6")
	env.ambient_light_energy = float(_theme.get("hemi", 0.5)) * 1.6
	env.fog_enabled = true
	env.fog_light_color = fog
	env.fog_density = float(_theme.get("fog_density", 0.036))
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)


# --- Labirint -----------------------------------------------------------------

func _generate_maze() -> void:
	_walls.clear()
	for z in _grid:
		var row := PackedByteArray()
		row.resize(_grid)
		row.fill(1)
		_walls.append(row)

	var stack: Array[Vector2i] = [Vector2i(1, 1)]
	_walls[1][1] = 0
	while not stack.is_empty():
		var cur: Vector2i = stack.back()
		var candidates: Array[Vector2i] = []
		for step in [Vector2i(2, 0), Vector2i(-2, 0), Vector2i(0, 2), Vector2i(0, -2)]:
			var n: Vector2i = cur + step
			if n.x > 0 and n.y > 0 and n.x < _grid - 1 and n.y < _grid - 1 and int(_walls[n.y][n.x]) == 1:
				candidates.append(n)
		if candidates.is_empty():
			stack.pop_back()
			continue
		var nxt: Vector2i = candidates[randi() % candidates.size()]
		_walls[int((cur.y + nxt.y) / 2)][int((cur.x + nxt.x) / 2)] = 0
		_walls[nxt.y][nxt.x] = 0
		stack.append(nxt)

	# qo'shimcha ochiq yo'llar — labirint tor bo'lib qolmasin
	for i in int(_grid * _grid * 0.06):
		_walls[randi_range(1, _grid - 2)][randi_range(1, _grid - 2)] = 0

	_open_cells.clear()
	for z in _grid:
		for x in _grid:
			if int(_walls[z][x]) == 0:
				_open_cells.append(Vector2i(x, z))

	_spawn = cell_to_world(1, 1)
	_exit_pos = _pick_farthest(_spawn)
	_monster_spawn = _pick_farthest(_exit_pos * 0.35)
	if _monster_spawn.distance_to(_spawn) < _cell * 4.0:
		_monster_spawn = _pick_farthest(_exit_pos)


func _pick_farthest(from: Vector3) -> Vector3:
	var far := Vector2i(1, 1)
	var far_d := -1.0
	for cell in _open_cells:
		var d := from.distance_squared_to(cell_to_world(cell.x, cell.y))
		if d > far_d:
			far_d = d
			far = cell
	return cell_to_world(far.x, far.y)


func cell_to_world(x: int, z: int) -> Vector3:
	return Vector3((x - _grid * 0.5) * _cell, 0.0, (z - _grid * 0.5) * _cell)


func get_spawn_position() -> Vector3:
	return _spawn + Vector3(0, 0.1, 0)


func get_monster_spawn() -> Vector3:
	return _monster_spawn


func is_open_cell(x: int, z: int) -> bool:
	return x >= 0 and z >= 0 and x < _grid and z < _grid and int(_walls[z][x]) == 0


func is_wall(x: int, z: int) -> bool:
	return x < 0 or z < 0 or x >= _grid or z >= _grid or int(_walls[z][x]) == 1


# --- Geometriya ---------------------------------------------------------------

func _material(color: Color, emission: bool = false) -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 0.92
	if emission:
		mat.emission_enabled = true
		mat.emission = color
		mat.emission_energy_multiplier = 1.8
	return mat


func _build_geometry() -> void:
	var size := _grid * _cell

	var floor_mesh := PlaneMesh.new()
	floor_mesh.size = Vector2(size, size)
	floor_mesh.material = _material(_floor_color())
	var floor_inst := MeshInstance3D.new()
	floor_inst.mesh = floor_mesh
	add_child(floor_inst)

	if not bool(_theme.get("open_sky", false)):
		var ceil_mesh := PlaneMesh.new()
		ceil_mesh.size = Vector2(size, size)
		ceil_mesh.material = _material(_ceil_color())
		var ceil_inst := MeshInstance3D.new()
		ceil_inst.mesh = ceil_mesh
		ceil_inst.position.y = _wall_h
		ceil_inst.rotation.x = PI
		add_child(ceil_inst)

	var water_level := float(_theme.get("water", 0.0))
	if water_level > 0.0:
		var water_mesh := PlaneMesh.new()
		water_mesh.size = Vector2(size, size)
		var water_mat := StandardMaterial3D.new()
		water_mat.albedo_color = Color(0.16, 0.5, 0.62, 0.55)
		water_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		water_mat.roughness = 0.08
		water_mat.metallic = 0.35
		water_mesh.material = water_mat
		var water_inst := MeshInstance3D.new()
		water_inst.mesh = water_mesh
		water_inst.position.y = water_level
		add_child(water_inst)

	var wall_positions: Array[Vector3] = []
	for z in _grid:
		for x in _grid:
			if int(_walls[z][x]) == 1:
				wall_positions.append(cell_to_world(x, z))

	var box := BoxMesh.new()
	box.size = Vector3(_cell, _wall_h, _cell)
	box.material = _material(_wall_color())
	_add_multimesh(box, wall_positions, Vector3(0, _wall_h * 0.5, 0))

	_lamp_cells.clear()
	var lamp_positions: Array[Vector3] = []
	var lamp_every: int = int(_theme.get("lamp_every", 3))
	for cell in _open_cells:
		if cell.x % lamp_every == 0 and cell.y % lamp_every == 0:
			var p := cell_to_world(cell.x, cell.y) + Vector3(0, _wall_h - 0.08, 0)
			lamp_positions.append(p)
			_lamp_cells.append(p)

	var lamp_mesh := BoxMesh.new()
	lamp_mesh.size = Vector3(1.5, 0.08, 0.7)
	lamp_mesh.material = _material(_col("sky", "#fffaf0"), true)
	_add_multimesh(lamp_mesh, lamp_positions, Vector3.ZERO)


func _add_multimesh(mesh: Mesh, positions: Array[Vector3], offset: Vector3) -> void:
	if positions.is_empty():
		return
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = positions.size()
	for i in positions.size():
		mm.set_instance_transform(i, Transform3D(Basis(), positions[i] + offset))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	add_child(mmi)


func _build_colliders() -> void:
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	var shape := BoxShape3D.new()
	shape.size = Vector3(_cell, _wall_h, _cell)
	for z in _grid:
		for x in _grid:
			if int(_walls[z][x]) != 1:
				continue
			var col := CollisionShape3D.new()
			col.shape = shape
			col.position = cell_to_world(x, z) + Vector3(0, _wall_h * 0.5, 0)
			body.add_child(col)


func _build_lights() -> void:
	_room_light = OmniLight3D.new()
	_room_light.omni_range = maxf(13.0, _cell * 3.2)
	_room_light.light_energy = float(_theme.get("light_energy", 1.35))
	_room_light.light_color = _col("sky", "#fffaf0")
	_room_light.shadow_enabled = false
	add_child(_room_light)


func _process(_delta: float) -> void:
	if _room_light == null or _lamp_cells.is_empty():
		return
	var p := get_tree().get_first_node_in_group("player") as Node3D
	if p == null:
		return
	var best := _lamp_cells[0]
	var best_d := INF
	for pos in _lamp_cells:
		var d := p.global_position.distance_squared_to(pos)
		if d < best_d:
			best_d = d
			best = pos
	_room_light.global_position = best + Vector3(0, -0.35, 0)


# --- Yig'iladigan buyumlar ---------------------------------------------------

func _spawn_collectibles() -> void:
	var total := int(_theme.get("collectibles", 8))
	if total <= 0:
		return
	var kind := String(_theme.get("collectible", "key"))
	var interact_mode := String(_theme.get("collectible_mode", "pickup")) == "interact"
	var placed := 0

	# zinapoya ustidagi 2 ta buyum/tugun
	for point in _platform_points:
		if placed >= total:
			break
		if interact_mode:
			_create_node(point + Vector3(0, 0.9, 0), kind)
		else:
			_create_collectible(point, kind)
		placed += 1

	var attempts := 0
	while placed < total and attempts < total * 400:
		attempts += 1
		var cell: Vector2i = _open_cells[randi() % _open_cells.size()]
		var pos := cell_to_world(cell.x, cell.y)
		if pos.distance_to(_spawn) < _cell * 3.0:
			continue
		if pos.distance_to(_exit_pos) < _cell * 1.5:
			continue
		if interact_mode:
			_create_node(pos + Vector3(0, 1.0, 0), kind)
		else:
			_create_collectible(pos, kind)
		placed += 1


func _create_collectible(pos: Vector3, kind: String) -> void:
	var color := Color(1.0, 0.82, 0.22)
	var size := Vector3(0.16, 0.5, 0.16)
	if kind == "beacon":
		color = Color(1.0, 0.32, 0.32)
		size = Vector3(0.34, 0.34, 0.34)
	elif kind == "core":
		color = Color(0.35, 0.95, 1.0)
		size = Vector3(0.3, 0.3, 0.3)

	var area := Area3D.new()
	area.collision_layer = 0
	area.collision_mask = 2
	area.monitoring = true
	area.position = pos + Vector3(0, 1.0, 0)

	var col := CollisionShape3D.new()
	var sphere := SphereShape3D.new()
	sphere.radius = 1.5
	col.shape = sphere
	area.add_child(col)

	var mesh_inst := MeshInstance3D.new()
	var pick_mesh := BoxMesh.new()
	pick_mesh.size = size
	pick_mesh.material = _material(color, true)
	mesh_inst.mesh = pick_mesh
	area.add_child(mesh_inst)

	add_child(area)
	area.body_entered.connect(_on_collectible_touched.bind(area))


func _on_collectible_touched(body: Node3D, area: Area3D) -> void:
	if not body.is_in_group("player"):
		return
	GameState.add_key()
	area.queue_free()


# --- Chiqish ------------------------------------------------------------------

func _build_exit() -> void:
	var area: Area3D = EXIT_DOOR_SCRIPT.new()
	area.collision_layer = 4
	area.collision_mask = 2
	area.monitoring = false
	area.position = _exit_pos + Vector3(0, 0, -1.2)

	var col := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(2.6, 2.6, 1.2)
	col.shape = box
	area.add_child(col)

	var open_exit := bool(_theme.get("open_exit", false))
	var mesh_inst := MeshInstance3D.new()
	var door_mesh := BoxMesh.new()
	door_mesh.size = Vector3(2.4, 2.8, 0.25)
	door_mesh.material = _material(Color(0.13, 0.75, 0.35) if open_exit else Color(0.2, 0.45, 0.32), true)
	mesh_inst.mesh = door_mesh
	area.add_child(mesh_inst)

	add_child(area)


# --- GLB props (devorga taqalgan joylashuv) ----------------------------------

func _spawn_props() -> void:
	var models: Array = _theme.get("props", [])
	if models.is_empty() or _open_cells.is_empty():
		return

	var spots := _wall_adjacent_cells()
	if spots.is_empty():
		return

	# mavjud bo'lmagan modellar ro'yxatdan chiqariladi — qolganlari joylashaveradi
	var candidates: Array[String] = []
	for m in models:
		candidates.append(String(m))

	var used: Array[Vector3] = []
	var placed := 0
	for spot in spots:
		if placed >= 12 or candidates.is_empty():
			break
		var cell: Vector2i = spot["cell"]
		var pos: Vector3 = cell_to_world(cell.x, cell.y) + Vector3(spot["offset"])
		var too_close := false
		for prev in used:
			if prev.distance_to(pos) < _cell * 0.9:
				too_close = true
				break
		if too_close:
			continue
		var model: String = candidates[placed % candidates.size()]
		if _add_prop(model, pos, float(spot["rot"])):
			used.append(pos)
			placed += 1
		else:
			candidates.erase(model)

	if placed == 0:
		print("[Level] Props topilmadi — res://assets/models/ ga %s.glb kabi fayl tashlang." % String(models[0]))


func _wall_adjacent_cells() -> Array:
	var out: Array = []
	for cell in _open_cells:
		var dirs := [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]
		var hits: Array[Vector2i] = []
		for d in dirs:
			if is_wall(cell.x + d.x, cell.y + d.y):
				hits.append(d)
		if hits.is_empty():
			continue
		if cell_to_world(cell.x, cell.y).distance_to(_spawn) < _cell * 2.0:
			continue
		if cell_to_world(cell.x, cell.y).distance_to(_exit_pos) < _cell * 1.6:
			continue
		var d2: Vector2i = hits[randi() % hits.size()]
		# devorga tiraladi, yuzi xona ichkarisiga qaragan
		var yaw := atan2(float(d2.x), float(d2.y))
		var offset := Vector3(float(d2.x), 0.0, float(d2.y)) * (_cell * 0.5 - 0.45)
		out.append({"cell": cell, "rot": yaw, "offset": offset + Vector3(0, 0.02, 0)})
	out.shuffle()
	return out


func _add_prop(file_name: String, pos: Vector3, rot_y: float) -> bool:
	var full_name := file_name if file_name.contains(".") else file_name + ".glb"
	var node := _instantiate_model("res://assets/models/" + full_name)
	if node == null:
		return false
	add_child(node)
	node.position = pos
	node.rotation.y = rot_y + randf_range(-0.08, 0.08)
	_fit_to_height(node, randf_range(1.5, 2.3))
	return true


## GLB ni ikki yo'l bilan yuklaydi: import qilingan bo'lsa `load()`,
## aks holda Godot'ning runtime GLTF importeri (import qilish shart emas).
func _instantiate_model(path: String) -> Node3D:
	if not FileAccess.file_exists(path):
		return null
	var packed := load(path) as PackedScene
	if packed != null:
		var inst := packed.instantiate()
		if inst is Node3D:
			return inst as Node3D
		return null
	var doc := GLTFDocument.new()
	var state := GLTFState.new()
	var err := doc.append_from_file(ProjectSettings.globalize_path(path), state)
	if err != OK:
		return null
	var scene := doc.generate_scene(state)
	return scene as Node3D


## GLB modelni taxminiy balandlikka keltiradi (targetH) — JS'dagi
## `targetH` mantiqining soddalashtirilgan ko'chirmasi.
func _fit_to_height(node: Node3D, target_h: float) -> void:
	var box := AABB()
	var found := false
	for child in node.find_children("*", "MeshInstance3D", true, false):
		var mesh_inst := child as MeshInstance3D
		if mesh_inst == null or mesh_inst.mesh == null:
			continue
		var local := mesh_inst.get_aabb()
		var xform := node.global_transform.affine_inverse() * mesh_inst.global_transform
		local = xform * local
		box = local if not found else box.merge(local)
		found = true
	if not found or box.size.y <= 0.001:
		return
	var scale_factor := target_h / box.size.y
	node.scale = Vector3.ONE * clampf(scale_factor, 0.05, 20.0)


# --- Ventilyatsiya tunnellari (2-bosqich) -------------------------------------

var _vent_cells: Array[Vector2i] = []
var _pickup_count := 0
var _node_count := 0


func _find_dead_ends() -> Array[Vector2i]:
	var out: Array[Vector2i] = []
	for cell in _open_cells:
		var openings := 0
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			if not is_wall(cell.x + d.x, cell.y + d.y):
				openings += 1
		if openings == 1:
			out.append(cell)
	return out


## O'lik uchdan chiqadigan koridorni past shiftli (1.25 m) emaklash
## tunneliga aylantiradi va devordagi katakni maxfiy xona qiladi.
## JS'dagi crouch-only ventilyatsiya tunnellari va maxfiy xonalar.
func _carve_vents() -> void:
	if not bool(_theme.get("vents", false)):
		return
	var dead_ends := _find_dead_ends()
	dead_ends.shuffle()
	var made := 0
	for dead in dead_ends:
		if made >= 4:
			break
		if _vent_cells.has(dead):
			continue
		var back_dir := Vector2i.ZERO
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			if not is_wall(dead.x + d.x, dead.y + d.y):
				back_dir = d
				break
		if back_dir == Vector2i.ZERO:
			continue

		var run: Array[Vector2i] = [dead]
		var x: int = dead.x + back_dir.x
		var z: int = dead.y + back_dir.y
		for _step in 2:
			if x < 1 or z < 1 or x > _grid - 2 or z > _grid - 2:
				break
			if int(_walls[z][x]) != 0:
				break
			if _vent_cells.has(Vector2i(x, z)):
				break
			run.append(Vector2i(x, z))
			x += back_dir.x
			z += back_dir.y
		if run.size() < 3:
			continue

		# o'lik uchning orqasidagi devor katagi — maxfiy xona
		var room := Vector2i(dead.x - back_dir.x, dead.y - back_dir.y)
		if room.x < 1 or room.y < 1 or room.x > _grid - 2 or room.y > _grid - 2:
			continue
		if int(_walls[room.y][room.x]) != 1:
			continue
		_walls[room.y][room.x] = 0

		for cell in run:
			_vent_cells.append(cell)
		made += 1
		var kind := "battery" if made % 2 == 0 else "almond"
		_spawn_interactable(cell_to_world(room.x, room.y) + Vector3(0, 0.7, 0), kind)
	if made > 0:
		print("[Level] ventilyatsiya tunnellari: %d" % made)


func _build_vent_ceilings() -> void:
	if _vent_cells.is_empty():
		return
	var body := StaticBody3D.new()
	body.collision_layer = 1
	body.collision_mask = 0
	add_child(body)
	var box := BoxMesh.new()
	box.size = Vector3(_cell, 0.2, _cell)
	box.material = _material(_ceil_color())
	var positions: Array[Vector3] = []
	for cell in _vent_cells:
		var p := cell_to_world(cell.x, cell.y) + Vector3(0, 1.25, 0)
		positions.append(p)
		var col := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = Vector3(_cell, 0.2, _cell)
		col.shape = shape
		col.position = p
		body.add_child(col)
	_add_multimesh(box, positions, Vector3.ZERO)


# --- Zinapoyalar (5-bekat) ----------------------------------------------------

var _platform_points: Array[Vector3] = []


func _find_open_block() -> Vector2i:
	var candidates: Array[Vector2i] = []
	for cell in _open_cells:
		if cell.x + 1 >= _grid - 1 or cell.y + 1 >= _grid - 1:
			continue
		if not (is_open_cell(cell.x + 1, cell.y) and is_open_cell(cell.x, cell.y + 1) and is_open_cell(cell.x + 1, cell.y + 1)):
			continue
		if cell_to_world(cell.x, cell.y).distance_to(_spawn) < _cell * 4.0:
			continue
		candidates.append(cell)
	if candidates.is_empty():
		return Vector2i(-1, -1)
	return candidates[randi() % candidates.size()]


## 2x2 ochiq joyda 3 m balandlikka chiqadigan pogonalar + rampa kollayderi
## va yuqorida maydoncha. Pogonaning o'zi emas, rampa bo'ylab yuriladi.
func _build_stairs() -> void:
	if not bool(_theme.get("stairs", false)):
		return
	var origin := _find_open_block()
	if origin.x < 0:
		print("[Level] zinapoya uchun 2x2 ochiq joy topilmadi")
		return

	var centre := cell_to_world(origin.x, origin.y) + Vector3(_cell * 0.5, 0, _cell * 0.5)
	var run := 5.6
	var rise := 3.0
	var width := 1.8
	var steps := 10
	var step_depth := run / steps
	var step_h := rise / steps

	var step_mesh := BoxMesh.new()
	step_mesh.size = Vector3(step_depth, step_h, width)
	step_mesh.material = _material(_floor_color().lerp(Color(0.75, 0.72, 0.6), 0.35))
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = step_mesh
	mm.instance_count = steps
	for i in steps:
		var px := centre.x - run * 0.5 + step_depth * (i + 0.5)
		var py := step_h * (i + 1) * 0.5
		var basis := Basis().scaled(Vector3(1, i + 1, 1))
		mm.set_instance_transform(i, Transform3D(basis, Vector3(px, py, centre.z)))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	add_child(mmi)

	var ramp_body := StaticBody3D.new()
	ramp_body.collision_layer = 1
	ramp_body.collision_mask = 0
	add_child(ramp_body)
	var ramp_col := CollisionShape3D.new()
	var ramp_shape := BoxShape3D.new()
	ramp_shape.size = Vector3(sqrt(run * run + rise * rise), 0.25, width)
	ramp_col.shape = ramp_shape
	ramp_col.position = Vector3(centre.x, rise * 0.55, centre.z)
	ramp_col.rotation.z = atan2(rise, run)
	ramp_body.add_child(ramp_col)

	var platform_pos := Vector3(centre.x + run * 0.5 + 1.1, rise, centre.z)
	var plat_body := StaticBody3D.new()
	plat_body.collision_layer = 1
	plat_body.collision_mask = 0
	add_child(plat_body)
	var plat_col := CollisionShape3D.new()
	var plat_shape := BoxShape3D.new()
	plat_shape.size = Vector3(2.4, 0.2, 2.4)
	plat_col.shape = plat_shape
	plat_col.position = platform_pos + Vector3(0, -0.1, 0)
	plat_body.add_child(plat_col)

	var plat_mesh := BoxMesh.new()
	plat_mesh.size = Vector3(2.4, 0.2, 2.4)
	plat_mesh.material = _material(_floor_color())
	var plat_inst := MeshInstance3D.new()
	plat_inst.mesh = plat_mesh
	plat_inst.position = platform_pos + Vector3(0, -0.1, 0)
	add_child(plat_inst)

	for z_dir in [-1.0, 1.0]:
		var rail_mesh := BoxMesh.new()
		rail_mesh.size = Vector3(2.4, 0.9, 0.1)
		rail_mesh.material = _material(_wall_color())
		var rail := MeshInstance3D.new()
		rail.mesh = rail_mesh
		rail.position = platform_pos + Vector3(0, 0.45, z_dir * 1.15)
		add_child(rail)

	_platform_points.clear()
	_platform_points.append(platform_pos + Vector3(-0.55, 0.15, -0.55))
	_platform_points.append(platform_pos + Vector3(0.55, 0.15, 0.55))
	print("[Level] zinapoyalar qurildi (%.1f m balandlik)" % rise)


# --- Bodom suvi / batareya va E bilan olinadigan buyumlar ---------------------

func _spawn_pickups() -> void:
	for i in int(_theme.get("almond", 2)):
		_spawn_random_interactable("almond")
	for i in int(_theme.get("battery", 2)):
		_spawn_random_interactable("battery")


func _spawn_random_interactable(kind: String) -> void:
	if _open_cells.is_empty():
		return
	for _attempt in 40:
		var cell: Vector2i = _open_cells[randi() % _open_cells.size()]
		var pos := cell_to_world(cell.x, cell.y) + Vector3(0, 0.7, 0)
		if pos.distance_to(_spawn) < _cell * 1.5:
			continue
		_spawn_interactable(pos, kind)
		return


func _spawn_interactable(pos: Vector3, kind: String) -> void:
	_pickup_count += 1
	var area: Area3D = INTERACTABLE_SCRIPT.new()
	area.kind = kind
	area.collision_layer = 4
	area.collision_mask = 2
	area.monitoring = false
	area.position = pos

	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(1.0, 1.2, 1.0)
	col.shape = shape
	area.add_child(col)

	var mesh_inst := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	if kind == "almond":
		mesh.size = Vector3(0.16, 0.34, 0.16)
		mesh.material = _material(Color(0.95, 0.9, 0.78), true)
	else:
		mesh.size = Vector3(0.26, 0.14, 0.12)
		mesh.material = _material(Color(0.35, 0.85, 0.45), true)
	mesh_inst.mesh = mesh
	area.add_child(mesh_inst)

	add_child(area)


## 14/15 bekatlaridagi tugun: faqat E bilan yoqiladi, o'zi olinmaydi.
func _create_node(pos: Vector3, kind: String) -> void:
	_node_count += 1
	var color := Color(1.0, 0.32, 0.32) if kind == "beacon" else Color(0.35, 0.9, 1.0)
	var area: Area3D = INTERACTABLE_SCRIPT.new()
	area.kind = "node"
	area.collision_layer = 4
	area.collision_mask = 2
	area.monitoring = false
	area.position = pos

	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(0.9, 2.4, 0.9)
	col.shape = shape
	area.add_child(col)

	var mesh_inst := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = Vector3(0.24, 2.2, 0.24)
	mesh.material = _material(color, true)
	mesh_inst.mesh = mesh
	mesh_inst.position.y = 0.2
	area.add_child(mesh_inst)

	var base_inst := MeshInstance3D.new()
	var base_mesh := BoxMesh.new()
	base_mesh.size = Vector3(0.7, 0.16, 0.7)
	base_mesh.material = _material(color.darkened(0.35))
	base_inst.mesh = base_mesh
	base_inst.position.y = -0.85
	area.add_child(base_inst)

	add_child(area)
