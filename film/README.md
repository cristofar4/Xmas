# bitten, the launch film

60 seconds, 1920 by 1080, 30 frames a second. `bitten-launch-film.mp4` is the finished film, ready to post.

Nothing in it was filmed off a screen. The website is photographed one frame at a time with its own clock held still, so every move is perfectly smooth. The letters, the lights and the hanging phones are a real 3D set, lit bulb by bulb. The music is played and mixed by the scripts in this folder, and every cut lands on a beat.

## Second by second

| Time | What happens |
| --- | --- |
| 0:00 | The lights come on, one note each. Three letters, six bulbs, the name |
| 0:04 | Norm, an ordinary man. The bauble behind him opens her eyes |
| 0:09 | Ow. Then it starts to knit |
| 0:12 | Suits him. Christmas notices |
| 0:18 | Twelve windows, twelve notes |
| 0:22 | Pull, on the beat, until the rope says OK, stop |
| 0:28 | Wrap one, sign it, send it. It opens on a phone, hanging in the tree |
| 0:32 | Say freeze |
| 0:35 | The dog checks the list |
| 0:38 | Christmas is a race |
| 0:42 | Together. By morning it had worn off |
| 0:47 | One swipe, one scene |
| 0:51 | The line to remember, then the whole story backwards in one breath |
| 0:54 | The name, Norm on top of it, and one last ow |

The beat: three crotchets to a bar at 180 a minute, so a bar is exactly 30 frames and a quaver is 5.

## Make it again

Start the site with `npm run dev` in the folder above, then, in this folder (it takes an hour or two and about 5 GB):

```bash
npm install --no-save playwright
pip install numpy scipy opencv-python-headless pillow soundfile pyloudnorm OpenEXR bpy
apt install fluidsynth musescore-general-soundfont sonic-pi-samples ffmpeg

./roll.sh A "norm eyes wake wings lunge ow knit suits suitsx p0 p1 p2 p3 p4"   # photograph the site, shot by shot (the full list is in shots.js)
node pola.js                                                                   # the five polaroids
python set.py -- json wide.json w 2304 h 1296 spp 22 pass depth,moon,amb,b00,b01,b02,b03,b04,b05,b06,b07,b08,b09,b10,b11,b12,b13,b14,b15,key,red out set/wide
python set.py -- json wide.json w 1920 h 1080 spp 16 pass x frames 0:90:2 out set/rake
python phone.py -- mode gift w 1600 h 900 spp 12 frames 0:30:1 out set/gift
python phone.py -- mode finale w 1600 h 900 spp 12 frames 0:90:1 out set/finale
python score.py && python mix.py && python sfx.py && python final_mix.py       # the band, the effects, the master
python render.py 4 0:1800                                                      # the edit
./encode.sh bitten-launch-film.mp4
```

| File | What it does |
| --- | --- |
| `shoot.js`, `shots.js` | The camera and the shot list |
| `set.py`, `phone.py` | The 3D set and the hanging phones |
| `act1.py`, `act2.py`, `comp.py` | The edit: every cut, camera move and title |
| `kit.py` | Lenses, blur, light, grain |
| `score.py`, `tone.py`, `mix.py`, `sfx.py`, `final_mix.py` | The music and the sound |

## Whose work is in it

The photographs are the ones on the website, and their photographers are named in the main README. Eight of them are under CC BY 2.0, which asks for credit, so the end card names them: JD Hancock, Matti Mattila, Ian Mackinnon, jules, Femundløpet Presse, Queen Bee, skyandsea876 and Personal Creations. All were cut out, and some were recoloured. The rest are from Unsplash.

The tune is *Shchedryk* by Mykola Leontovych, 1916, in the public domain. The arrangement was written for this film. The instruments are the MuseScore General sound font (MIT licence), and the drums are from the Sonic Pi samples (public domain, CC0). The lettering is Parkinsans, Amatic SC, Lilita One, Molle and Gochi Hand, all under the SIL Open Font Licence.
