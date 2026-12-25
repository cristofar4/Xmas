# Phones hung up like baubles: gold cap, red thread. Two pictures per frame: the phones themselves, and a map that says which point of which screen every pixel shows.
import bpy, sys, math, os, time
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; opt = dict(zip(A[::2], A[1::2])); W, H = int(opt['w']), int(opt['h']); spp = int(opt.get('spp', 24)); mode = opt['mode']; out = opt['out']; os.makedirs(out, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
PH, PW, PD, PR = 2.0, .957, .098, .152
def mat(name, color, rough=.4, metal=0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m
def rr(w, h, r, n=14):
    p = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); p.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return p
def obj(name, v, f, m, smooth=False):
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.update(); d.materials.append(m); o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    if smooth: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    return o
def slab(name, w, h, r, d, bev, m):  # rounded slab with a rounded edge: rings from the back to the front
    rings = []; k = 7
    for i in range(k + 1): a = math.pi / 2 * i / k; rings.append((bev * (1 - math.sin(a)), d / 2 - bev * (1 - math.cos(a))))
    rings = rings + [(q, -y) for q, y in reversed(rings)]; v = []; f = []
    for q, y in rings: v += [(x, y, z) for x, z in rr(w - 2 * q, h - 2 * q, max(.01, r - q))]
    n = len(rr(w, h, r))
    for i in range(len(rings) - 1): f += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    f.append(tuple(range(n))); f.append(tuple(reversed(range((len(rings) - 1) * n, len(rings) * n)))); return obj(name, v, f, m, True)
def lathe(name, pr, m, seg=40, ridge=0):
    v, f = [], []
    for r, z in pr:
        for s in range(seg): a = 2 * math.pi * s / seg; q = r * (1 + (ridge if s % 2 else 0)); v.append((q * math.cos(a), q * math.sin(a), z))
    for i in range(len(pr) - 1):
        for s in range(seg): f.append((i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s))
    return obj(name, v, f, m, not ridge)
steel = mat('steel', (.09, .088, .092), .3, 1.0); black = mat('black', (.004, .004, .005), .05, 0, Coat_Weight=1.0, Coat_Roughness=.02); gold = mat('gold', (1.0, .62, .2), .2, 1.0); red = mat('thread', (.42, .004, .008), .6, 0); glass = mat('screen', (.002, .002, .003), .04, 0, Coat_Weight=1.0, Coat_Roughness=.015)
idm = []
def phone(i):
    root = bpy.data.objects.new('root%d' % i, None); sc.collection.objects.link(root); parts = []
    parts.append(slab('body', PW, PH, PR, PD, .03, steel)); sw, sh, r = PW - .046, PH - .046, PR - .018
    p = rr(sw, sh, r); y = -PD / 2 - .0012; parts.append(obj('bezel', [(x, y, z) for x, z in p], [tuple(range(len(p)))], black)); b = .02; p = rr(sw - 2 * b, sh - 2 * b, r - b * .8); s = obj('screen%d' % i, [(x, y - .0010, z) for x, z in p], [tuple(range(len(p)))], glass); parts.append(s)
    uv = s.data.uv_layers.new(name='uv'); ww, hh = sw - 2 * b, sh - 2 * b
    for lp in s.data.loops: v = s.data.vertices[lp.vertex_index].co; uv.data[lp.index].uv = (v.x / ww + .5, v.z / hh + .5)
    m = bpy.data.materials.new('id%d' % i); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); u = t.nodes.new('ShaderNodeUVMap'); u.uv_map = 'uv'; se = t.nodes.new('ShaderNodeSeparateXYZ'); co = t.nodes.new('ShaderNodeCombineXYZ'); co.inputs[2].default_value = (i + 1) / 10; em = t.nodes.new('ShaderNodeEmission'); ou = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(u.outputs[0], se.inputs[0]); t.links.new(se.outputs[0], co.inputs[0]); t.links.new(se.outputs[1], co.inputs[1]); t.links.new(co.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], ou.inputs[0]); idm.append(m)
    for x, z, h in ((PW / 2 + .004, .34, .2), (-PW / 2 - .004, .42, .12), (-PW / 2 - .004, .22, .2), (-PW / 2 - .004, -.02, .2)): k = slab('btn', .016, h, .007, .034, .006, steel); k.location = (x, 0, z); parts.append(k)
    c = lathe('cap', [(.0, PH / 2 + .115), (.1, PH / 2 + .115), (.118, PH / 2 + .1), (.12, PH / 2 - .004)], gold, 48, -.07); parts.append(c)
    d = bpy.data.curves.new('ring', 'CURVE'); d.dimensions = '3D'; d.bevel_depth = .013; q = d.splines.new('POLY'); q.points.add(40)
    for j in range(41): a = 2 * math.pi * j / 40; q.points[j].co = (.062 * math.cos(a), 0, PH / 2 + .165 + .062 * math.sin(a), 1)
    o = bpy.data.objects.new('ring', d); d.materials.append(gold); sc.collection.objects.link(o); parts.append(o)
    d = bpy.data.curves.new('th', 'CURVE'); d.dimensions = '3D'; d.bevel_depth = .013
    for ph in (0, math.pi):
        q = d.splines.new('POLY'); n = 300; q.points.add(n)
        for j in range(n + 1): z = PH / 2 + .21 + 9 * j / n; a = z * 26 + ph; q.points[j].co = (.0085 * math.cos(a), .0085 * math.sin(a), z, 1)
    for k in range(10):  # a small bow, tied once
        pass
    o = bpy.data.objects.new('th', d); d.materials.append(red); sc.collection.objects.link(o); parts.append(o)
    for o in parts: o.parent = root
    return root
def area(loc, look, size, power, color=(1, 1, 1), sy=None):
    d = bpy.data.lights.new('l', 'AREA'); d.size = size; d.energy = power; d.color = color
    if sy: d.shape = 'RECTANGLE'; d.size_y = sy
    o = bpy.data.objects.new('l', d); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
area((-5, -5.5, 5), (0, 0, 0), 3.4, 620, (1, .95, .9)); area((6, -2.5, 1.5), (0, 0, 0), 1.2, 380, (1, 1, 1), 6); area((-6.5, -1, -1), (0, 0, 0), .9, 260, (.85, .92, 1), 6); area((0, -3, 8), (0, 0, 0), 5, 300)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .35
wall = obj('wall', [(-30, 1.15, -20), (30, 1.15, -20), (30, 1.15, 20), (-30, 1.15, 20)], [(0, 1, 2, 3)], mat('w', (.8, .8, .8), .9)); wall.is_shadow_catcher = True; sc.collection.objects.unlink(wall)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; cam.sensor_width = 36; cam.lens = 60; cam.clip_end = 200
HANG = 5.2  # the nail, this far above the middle of the phone
def ease(k): k = max(0, min(1, k)); return 1 - (1 - k) ** 4
def drop(t): return 0 if t < 0 else 1 - math.exp(-t * 7.5) * (math.cos(t * 15) + .5 * math.sin(t * 15))
if mode == 'finale':
    SET = [(0, 0, 0, 0, 1), (-1.36, .22, 30, 1, -1), (1.36, .22, 30, 2, 1), (-2.72, .4, 60, 3, -1), (2.72, .4, 60, 4, 1)]  # x, depth, frame it drops, id, first swing
    roots = [phone(i) for i in range(5)]
    def pose(f):
        for (x, y, f0, i, s), r in zip(SET, roots):
            t = (f - f0) / 30; k = drop(t); hit = 0  # every bar the band gives them another push
            for b in range(4):
                tb = f / 30 - b
                if tb >= 0 and b * 30 >= f0: hit += s * (-1) ** b * math.radians(7.5 - i * .5) * math.exp(-tb * 1.15) * math.sin(tb * 2 * math.pi)
            th = hit; yaw = s * math.radians(17) * math.exp(-max(0, t) * 1.0) * math.cos(max(0, t) * 5.2 + .4 * i) + math.radians(5) * math.sin(f / 30 * 3.1 + i * 1.7)
            nail = Vector((x, y, HANG + (1 - k) * 7.5)); r.matrix_world = Matrix.Translation(nail) @ Matrix.Rotation(th, 4, 'Y') @ Matrix.Translation((0, 0, -HANG)) @ Matrix.Rotation(yaw, 4, 'Z')
            for c in r.children: c.hide_render = f < f0 - 1
        d = 6.75 + 1.35 * ease((f - 27) / 15) + 3.2 * ease((f - 57) / 15) - .012 * (f % 30); co.location = (0, -d, .06); co.rotation_euler = (math.pi / 2, 0, 0)
else:
    roots = [phone(0)]
    def pose(f):
        k = ease(f / 26); roots[0].matrix_world = Matrix.Translation((0, 0, HANG)) @ Matrix.Rotation(math.radians(6) * math.exp(-f / 14) * math.cos(f / 5.5), 4, 'Y') @ Matrix.Translation((0, 0, -HANG)) @ Matrix.Rotation(math.radians(-34 + 30 * k + f * .16), 4, 'Z') @ Matrix.Rotation(math.radians(4 * (1 - k)), 4, 'X'); co.location = (0, -6.75 + .02 * f, .06); co.rotation_euler = (math.pi / 2, 0, 0)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.max_bounces = 4; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 5; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'FAST'; cy.denoising_quality = 'BALANCED'
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(opt.get('threads', 4)); sc.render.use_persistent_data = False
im = sc.render.image_settings; im.file_format = 'OPEN_EXR'; im.color_mode = 'RGBA'; hold = bpy.data.materials.new('hold'); hold.use_nodes = True; t = hold.node_tree; t.nodes.clear(); e = t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (0, 0, 0, 1); ou = t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0], ou.inputs[0])
slots = [(o, s, s.material) for o in sc.objects if o.type in ('MESH', 'CURVE') for s in o.material_slots]
def maps(on):
    for o, s, m in slots: s.link = 'OBJECT'; s.material = (idm[int(o.name[6:].split('.')[0])] if o.name.startswith('screen') else hold) if on else m
    wall.hide_render = on; cy.use_denoising = not on; cy.samples = 1 if on else spp; cy.use_adaptive_sampling = not on; cy.adaptive_threshold = .03; cy.pixel_filter_type = 'BOX' if on else 'BLACKMAN_HARRIS'; cy.filter_width = .01 if on else 1.5; bg.inputs[1].default_value = 0 if on else .35
    sc.render.resolution_x, sc.render.resolution_y = (W * 2, H * 2) if on else (W, H); im.color_depth = '32' if on else '16'
a, b, st = [int(v) for v in opt['frames'].split(':')]
for f in range(a, b, st):
    p = '%s/%04d.exr' % (out, f); q = '%s/%04d_uv.exr' % (out, f)
    if os.path.exists(p) and os.path.exists(q): continue
    t0 = time.time(); pose(f)
    for on, path in ((False, p), (True, q)): maps(on); sc.render.filepath = path[:-4] + '.part.exr'; bpy.ops.render.render(write_still=True); os.rename(path[:-4] + '.part.exr', path)
    maps(False); print('FRAME', f, round(time.time() - t0, 1), 's', flush=True)
