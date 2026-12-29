"""Run blender -b art/Dragon.blend -P art/export_dragon.py. Never saves the source."""
from pathlib import Path
import bpy

if not bpy.app.background:
    raise RuntimeError("Run as a background job")

root = bpy.data.objects['Ember Peak | Dragon study']
parts = {'Head | tilt here':'Head', 'Foreleg':'ArmL', 'Foreleg.001':'ArmR',
         'Left wing':'WingL', 'Right wing':'WingR', 'Curling tail':'Tail'}
scene = bpy.context.scene
deps = bpy.context.evaluated_depsgraph_get()
bpy.ops.object.select_all(action='DESELECT')

# Bake the studio materials into vertex colours. Keep one mesh per moving
# part and store its resting pose in model coordinates like the other assets.
groups = {'Body':[]}
for obj in root.children_recursive:
    if obj.type != 'MESH':
        continue
    parent = obj.parent
    while parent != root and parent.name not in parts:
        parent = parent.parent
    groups.setdefault(parts.get(parent.name,'Body'),[]).append(obj)

assert set(groups) == {'Body', *parts.values()}
for part, objects in groups.items():
    points, faces, colors, normals = [], [], [], []
    for obj in objects:
        evaluated = obj.evaluated_get(deps)
        src = evaluated.to_mesh()
        transform = evaluated.matrix_world
        normal_matrix = transform.to_3x3().inverted().transposed()
        attr = src.color_attributes.active_color
        indices = {}
        for face in src.polygons:
            material = src.materials[face.material_index]
            use_gradient = attr and material.name in ('b34b19','f86821')
            face_indices = []
            for idx in face.vertices:
                key = (idx, face.material_index, -1 if face.use_smooth else face.index)
                if key not in indices:
                    vertex = src.vertices[idx]
                    indices[key] = len(points)
                    points.append(transform @ vertex.co)
                    normals.append((normal_matrix @ (vertex.normal if face.use_smooth else face.normal)).normalized())
                    colors.extend(attr.data[idx].color if use_gradient else material.diffuse_color)
                face_indices.append(indices[key])
            faces.append(face_indices)
        evaluated.to_mesh_clear()
    name = 'EmberDragon' + part
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points,[],faces)
    mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
    mesh.update()
    mesh.normals_split_custom_set_from_vertices(normals)
    mesh.uv_layers.new(name='Surface')
    paint = mesh.color_attributes.new(name='Glaze', type='BYTE_COLOR', domain='POINT')
    paint.data.foreach_set('color',colors)
    model = bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(model)
    model.select_set(True)

target = Path(__file__).resolve().parents[1]/'public'/'dragon.glb'
bpy.ops.export_scene.gltf(filepath=str(target), use_selection=True,
    export_materials='NONE', export_vertex_color='ACTIVE',
    export_active_vertex_color_when_no_material=True, export_animations=False,
    export_meshopt_compression_enable=True)
