# The film set: giant letters in the snow and one string of sixteen bulbs. Every light is rendered on its own, so the lights can be played like an instrument later.
import bpy, sys, json, math, random, os, time
import numpy as np
from mathutils import Vector, noise
A = sys.argv[sys.argv.index('--') + 1:]; opt = dict(zip(A[::2], A[1::2]))
W, H = int(opt['w']), int(opt['h']); spp = int(opt.get('spp', 64)); J = json.load(open(opt['json'])); passes = opt['pass'].split(','); out = opt['out']; tall = J.get('H', 1080) > J.get('W', 1920); JW, JH = J.get('W', 1920), J.get('H', 1080)
U = JW / 19.2  # screen pixels in one unit
X = lambda px: (px - JW / 2) / U
Z = lambda py: (JH / 2 - py) / U
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; random.seed(4)
def mat(name, color, rough=.5, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b
def mesh(name, v, f, m, smooth=True):
    d = bpy.data.meshes.new(name); d.from_pydata([tuple(p) for p in v], [], [tuple(q) for q in f]); d.update(); o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    return o
# ---- letters
white, wb = mat('letters', (.9, .885, .86), .34); wb.inputs['Coat Weight'].default_value = .25; wb.inputs['Coat Roughness'].default_value = .12
font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts/parkinsans-800.ttf')); fs = J['fs'] / U; DEEP = .235 * fs; BEV = .011 * fs
def text(ch, size, ext=0, bev=0):
    c = bpy.data.curves.new(ch, 'FONT'); c.body = ch; c.font = font; c.size = size; c.extrude = ext; c.bevel_depth = bev; c.bevel_resolution = 4; c.offset = -bev; c.resolution_u = 16; o = bpy.data.objects.new(ch, c); sc.collection.objects.link(o); return o
probe = text('b', 1); bpy.context.view_layer.update(); k = J['asc'] / probe.dimensions.y; bpy.data.objects.remove(probe)
base = {}; letters = []
for ch, left, by in J['letters']:
    o = text(ch, fs * k, DEEP / 2 - BEV, BEV); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (X(left), DEEP / 2, Z(by)); o.data.materials.append(white); letters.append(o); base[by] = Z(by)
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
# ---- snow: a rolling floor, drifts against the letters, and a cap on everything that faces up
snow, sb = mat('snow', (.86, .89, .94), .62); sb.inputs['Subsurface Weight'].default_value = .0; sb.inputs['Sheen Weight'].default_value = .25
nt = snow.node_tree; tx = nt.nodes.new('ShaderNodeTexNoise'); tx.inputs['Scale'].default_value = 5; tx.inputs['Detail'].default_value = 12; tx.inputs['Roughness'].default_value = .68; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .1; co = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(co.outputs['Object'], tx.inputs['Vector']); nt.links.new(tx.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], sb.inputs['Normal'])
floor = min(base.values()); boxes = []
for o, (ch, left, by) in zip(letters, J['letters']):
    if abs(Z(by) - floor) < .01: bb = [o.matrix_world @ Vector(c) for c in o.bound_box]; boxes.append((min(b.x for b in bb), max(b.x for b in bb)))
nx, ny = 420, 300; xs = np.linspace(-26, 26, nx); ys = np.concatenate([np.linspace(-24, 3, 220), np.linspace(3.2, 40, 80)]); vs = []
for y in ys:
    for x in xs:
        z = .16 * noise.noise(Vector((x * .16, y * .16, 1.7))) + .07 * noise.noise(Vector((x * .55, y * .55, 9))) + .02 * noise.noise(Vector((x * 1.7, y * 1.7, 4)))
        d = min((max(a - x, 0, x - b) ** 2 + max(-y, 0, y - DEEP) ** 2) ** .5 for a, b in boxes); z += .3 * math.exp(-(d / .55) ** 2) * (.72 + .5 * noise.noise(Vector((x * .9, y * .5, 2)))) + .1 * math.exp(-(d / 1.6) ** 2)
        vs.append((x, y, floor - .2 + z))
fs_ = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(len(ys) - 1) for i in range(nx - 1)]; mesh('floor', vs, fs_, snow)
mb = bpy.data.metaballs.new('cap'); mb.resolution = .05; mb.render_resolution = .04; mb.threshold = .6; cap = bpy.data.objects.new('cap', mb); sc.collection.objects.link(cap); cap.data.materials.append(snow); n = 0
for o in letters:
    e = o.evaluated_get(dg); me = e.to_mesh(); mw = o.matrix_world
    for p in me.polygons:
        nn = (mw.to_3x3() @ p.normal).normalized()
        if nn.z < .8: continue
        vv = [mw @ me.vertices[i].co for i in p.vertices]; area = p.area; cnt = area / .0045; cnt = int(cnt) + (random.random() < cnt % 1)
        for _ in range(cnt):
            w = [random.random() ** .8 for _ in vv]; s = sum(w); q = sum((v * (a / s) for v, a in zip(vv, w)), Vector()); lump = .62 + .5 * max(0, noise.noise(Vector((q.x * .8, q.y * .8, q.z * .6))) + .4)
            m = mb.elements.new(); m.co = q + Vector((0, 0, .05 * lump)); m.radius = (.27 + .05 * random.random()) * lump * (fs / 4.86) ** .5; n += 1
    e.to_mesh_clear()
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); cm = bpy.data.meshes.new_from_object(cap.evaluated_get(dg)); bpy.data.objects.remove(cap); capo = bpy.data.objects.new('caps', cm); sc.collection.objects.link(capo); cm.materials.clear(); cm.materials.append(snow); cm.polygons.foreach_set('use_smooth', [True] * len(cm.polygons)); rm = capo.modifiers.new('r', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = .034; rm.use_smooth_shade = True; sm = capo.modifiers.new('s', 'SMOOTH'); sm.factor = .5; sm.iterations = 14
for nn_, sz, stg in (('big', .42, .11), ('mid', .13, .045), ('fine', .035, .014)):
    tt = bpy.data.textures.new(nn_, 'CLOUDS'); tt.noise_scale = sz; tt.noise_depth = 3; dm = capo.modifiers.new(nn_, 'DISPLACE'); dm.texture = tt; dm.texture_coords = 'GLOBAL'; dm.strength = stg; dm.mid_level = .45
print('snow lumps', n, 'faces', len(cm.polygons))
# ---- the string: it climbs over the word and runs off through the snow
COL = json.loads(opt.get('cols', '[]')) or ['#ff1f1c', '#12c45a', '#ff9d14', '#2a72ff', '#ff1f1c', '#ffdca0', '#12c45a', '#ff9d14', '#ff1f1c', '#2a72ff', '#ffdca0', '#ff1f1c', '#12c45a', '#ff9d14', '#ff1f1c', '#ffb04a']
def lin(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
PATH = J['path']  # [screen x, screen y, depth in units]
P = [Vector((X(a), c, Z(b))) for a, b, c in PATH]
def spline(P, t):
    n = len(P) - 1; i = min(int(t * n), n - 1); f = t * n - i; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]; return .5 * ((2 * b) + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
line = [spline(P, i / 900) for i in range(901)]; L = np.cumsum([0] + [(line[i + 1] - line[i]).length for i in range(900)])
green, _ = mat('wire', (.012, .05, .03), .42); cu = bpy.data.curves.new('wire', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .024; cu.bevel_resolution = 3
for ph in (0, math.pi):
    s = cu.splines.new('POLY'); s.points.add(900)
    for i, p in enumerate(line):
        a = L[i] * 7 + ph; s.points[i].co = (p.x, p.y + .026 * math.cos(a), p.z + .026 * math.sin(a), 1)
wo = bpy.data.objects.new('wire', cu); sc.collection.objects.link(wo); cu.materials.append(green)
def lathe(pr, m, seg=28):
    v, f = [], []
    for r, z in pr:
        for s in range(seg): a = 2 * math.pi * s / seg; v.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(pr) - 1):
        for s in range(seg): f.append((i * seg + s, i * seg + (s + 1) % seg, (i + 1) * seg + (s + 1) % seg, (i + 1) * seg + s))
    return v, f
BR = J.get('bulb', 1.0) * .5
glassy = [(.001, -1.02), (.045, -1.01), (.09, -.97), (.15, -.86), (.205, -.7), (.238, -.52), (.24, -.36), (.215, -.2), (.175, -.08), (.15, 0)]; sock = [(.001, .36), (.1, .355), (.13, .33), (.135, .2), (.16, .19), (.165, .02), (.172, .0), (.172, -.05), (.15, -.06)]
dark, _ = mat('socket', (.01, .035, .022), .38); bulbs = []
AT = J['at']; Lt = L[-1]
for i, q in enumerate(AT):
    j = int(np.searchsorted(L, q * Lt)); p = line[min(j, 900)]; h = lin(COL[i % len(COL)]); m = bpy.data.materials.new('glass%d' % i); m.use_nodes = True; t = m.node_tree; b = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*[v * .55 + .01 for v in h], 1); b.inputs['Roughness'].default_value = .1; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
    lw = t.nodes.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .42; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; lum = .2126 * h[0] + .7152 * h[1] + .0722 * h[2]; gg = 1 / max(.16, lum) ** .55; core = [(v * .95 + .05) * 3.4 / (13 * gg) for v in h]; mx.inputs[6].default_value = (*core, 1); mx.inputs[7].default_value = (*[(v * .99 + .004) * 1.25 / (13 * gg) for v in h], 1); t.links.new(lw.outputs['Facing'], mx.inputs[0]); lp = t.nodes.new('ShaderNodeLightPath'); my = t.nodes.new('ShaderNodeMix'); my.data_type = 'RGBA'; my.inputs[6].default_value = (*[v ** 1.5 * 2.1 for v in h], 1); t.links.new(lp.outputs['Is Camera Ray'], my.inputs[0]); t.links.new(mx.outputs[2], my.inputs[7]); t.links.new(my.outputs[2], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 0; rot = J['tilt'][i]
    for pr, ma, nm in ((glassy, m, 'g'), (sock, dark, 's')):
        v, f = lathe([(r * BR, z * BR) for r, z in pr], ma); o = mesh('%s%d' % (nm, i), v, f, ma); o.rotation_euler = [math.radians(a) for a in rot]; o.location = p + Vector((0, -.05, -.08 * BR))
    lum = .2126 * h[0] + .7152 * h[1] + .0722 * h[2]; bulbs.append((b, 1 / max(.16, lum) ** .55))
# ---- lights that are not bulbs
def area(name, loc, look, size, power, color):
    d = bpy.data.lights.new(name, 'AREA'); d.size = size; d.energy = power; d.color = color; o = bpy.data.objects.new(name, d); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o); d.use_shadow = True; return d
big = {'moon': area('moon', (-15, 15, 13), (0, 0, 0), 5, 7000, (.55, .72, 1)), 'key': area('key', (8, -13, 11), (0, 0, 0), 8, 2600, (1, .8, .58)), 'red': area('red', (-9, -10, 3), (0, 0, .4), 6, 2600, (1, .05, .03))}
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.16, .27, .6, 1)
# ---- camera: straight on, so the front of the letters falls exactly on the letters of the website
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; D = float(opt.get('dist', 24)); co.location = (0, -D, 0); co.rotation_euler = (math.pi / 2, 0, 0); cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 * D / 19.2; cam.clip_end = 200; cam.dof.use_dof = True; cam.dof.focus_distance = D - .1; cam.dof.aperture_fstop = float(opt.get('f', 1.1)) * (24 / D)
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = spp; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'FAST'; cy.denoising_quality = 'BALANCED'; cy.max_bounces = 5; cy.diffuse_bounces = 3; cy.glossy_bounces = 3; cy.transmission_bounces = 2; cy.sample_clamp_indirect = 6; cy.caustics_reflective = cy.caustics_refractive = False
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Raw'; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.threads_mode = 'AUTO'; sc.render.use_persistent_data = True
sc.render.threads_mode = 'FIXED'; sc.render.threads = int(opt.get('threads', 4))
# ---- the opening: low and close beside the first letter, looking down the row, while the music box switches the bulbs on one by one
def rake(f, N=90):
    k = f / N; e = k * k * (3 - 2 * k); a, b = Vector((-10.9, -5.6, -.62)), Vector((-9.7, -5.15, -.35)); co.location = a.lerp(b, k * .75 + e * .25); look = Vector((-4.0, -.1, .74)).lerp(Vector((-1.3, -.1, .74)), k * .5 + e * .5)
    d = look - co.location; co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); co.rotation_euler.rotate_axis('Z', math.radians(-1.5 + 1.5 * e)); cam.lens = 34; cam.dof.aperture_fstop = .55
    x = [P for P in AT]; n = 4 * (f / 30); i = min(int(n), 11); p = line[min(int(np.searchsorted(L, AT[i] * Lt)), 900)]; q = line[min(int(np.searchsorted(L, AT[min(i + 1, 11)] * Lt)), 900)]
    ax = d.normalized(); dist = [(line[min(int(np.searchsorted(L, AT[j] * Lt)), 900)] - co.location).dot(ax) for j in range(12)]; u = np.interp(f, [0, 12, 30, 55, 80, 90], [dist[1], dist[2], dist[4], dist[6], dist[8], dist[9]]); cam.dof.focus_distance = float(u)
NOTE = [b * 30 + q * 5 for b in range(4) for q in (0, 2, 3, 4)]
def glow(f, i):  # a filament warms up, overshoots a little, settles
    if not 1 <= i <= 12: return 0
    t = f - NOTE[i - 1]
    if t < 0: return 0
    return (1 - math.exp(-(t + .6) / 1.1)) * (1 + .55 * math.exp(-t / 5))
if 'frames' in opt:
    a, b, st = [int(v) for v in opt['frames'].split(':')]
    if opt.get('half') == '1': sc.render.image_settings.color_depth = '16'
    todo = sorted(set(range(a, b, st)) | ({15, 45, 75} if st == 2 else set()))
    for f in todo:
        path = '%s/%04d.exr' % (out, f)
        if os.path.exists(path): continue
        t0 = time.time(); rake(f)
        for i, (bb, g) in enumerate(bulbs): bb.inputs['Emission Strength'].default_value = 13 * g * glow(f, i)
        for kk in big: bpy.data.objects[kk].hide_render = kk != 'moon'
        big['moon'].energy = 7000 * .4; bg.inputs[1].default_value = .5 * .12
        cy.seed = f; sc.render.filepath = path[:-4] + '.part.exr'; bpy.ops.render.render(write_still=True); os.rename(path[:-4] + '.part.exr', path); print('FRAME', f, round(time.time() - t0, 1), 's', flush=True)
    sys.exit()
if 'depth' in passes:
    passes.remove('depth'); vl = sc.view_layers[0]; mm = bpy.data.materials.new('z'); mm.use_nodes = True; t = mm.node_tree; t.nodes.clear(); cd = t.nodes.new('ShaderNodeCameraData'); em = t.nodes.new('ShaderNodeEmission'); ou = t.nodes.new('ShaderNodeOutputMaterial'); cx = t.nodes.new('ShaderNodeCombineXYZ'); t.links.new(cd.outputs['View Z Depth'], cx.inputs[0]); lx = t.nodes.new('ShaderNodeObjectInfo'); t.links.new(cx.outputs[0], em.inputs['Color']); t.links.new(em.outputs[0], ou.inputs[0])
    vl.material_override = mm; cam.dof.use_dof = False; cy.use_denoising = False; cy.samples = 1; cy.pixel_filter_type = 'BOX'; cy.filter_width = .01; sc.render.image_settings.color_depth = '32'; sc.render.filepath = out + '/depth.exr'; bpy.ops.render.render(write_still=True); print('PASS depth', flush=True)
    vl.material_override = None; cam.dof.use_dof = True; cy.use_denoising = True; cy.samples = spp; cy.pixel_filter_type = 'BLACKMAN_HARRIS'; cy.filter_width = 1.5; sc.render.image_settings.color_depth = '16'
for name in passes:
    t0 = time.time()
    if os.path.exists('%s/%s.exr' % (out, name)): continue
    for i, (b, g) in enumerate(bulbs): b.inputs['Emission Strength'].default_value = 13 * g if name == 'b%02d' % i else 0
    for kk, d in big.items(): bpy.data.objects[kk].hide_render = kk != name
    bg.inputs[1].default_value = .5 if name == 'amb' else 0
    sc.render.filepath = '%s/%s.part.exr' % (out, name); bpy.ops.render.render(write_still=True); os.rename('%s/%s.part.exr' % (out, name), '%s/%s.exr' % (out, name)); print('PASS', name, round(time.time() - t0, 1), 's', flush=True)
