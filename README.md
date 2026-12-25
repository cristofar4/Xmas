# bitten

**A Christmas story with a sting in it.** One scroll, sixteen scenes.

Norm is an ordinary man. He is only an outline: white lines, always moving, living in a world made of real photographs. He never caught the Christmas bug. So it came down on a thread and got him. The suit grows on him, Christmas looms out of the fog, he throws presents through dark windows, drags half of December behind him on a rope, and by morning it has worn off. Nearly.

Nothing here is a template and nothing is a cartoon. Every object is a photograph. Only the line art is drawn, and it is drawn live, in code, about eight times a second.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # the finished site, in dist/
```

It is a plain static site. On Vercel, import the repository and press Deploy: there is nothing to set up, and the picture people see when the link is shared finds its own address. Anywhere else, give it one:

```bash
SITE_URL=https://your-address.com npm run build
```

## The film

[`film/bitten-launch-film.mp4`](film/bitten-launch-film.mp4) is a 60 second launch film, 1080p, with its own music, ready to post. How it was made, and how to make it again, is in [`film/`](film/).

## What works

| Scene | Do this |
| --- | --- |
| The lights at the top | They are the menu. One light is one chapter. On a phone, tap the string and it comes down like a curtain |
| The bell | A music box. Scrolling winds it up, and it slows down when you stop |
| bitten | Move close to the red bauble. She opens her eyes |
| Then Christmas noticed him | Tap the giants in the fog. They answer |
| Twelve windows | Tap a dark window. Norm throws a present and the light comes on |
| Now wrap one | Pick paper and ribbon, write a note, send the link. The other person shakes the box three times and it opens. The note lives inside the link, so nothing is stored anywhere |
| Say freeze | Take Norm's picture, or put your own photo in it. It never leaves the device |
| Who are you | Type a name. The dog has the list |
| Christmas is a race | The cars follow the real time in twelve cities |
| Together | Tap the table |
| By morning | Snooze him. He runs out of excuses |
| Back to Norm | Every drawing on the wall takes you back to its scene. Turn the mug |
| Take him home | Five wallpapers, painted at the exact size of the screen that asks |

People who ask their device for less motion get a picture book instead: scrolling turns pages. Every control works with a keyboard.

## Where things live

| File | What it is |
| --- | --- |
| `index.html` | All the words |
| `src/engine.js` | The stage. It turns scrolling into story: one swipe or one key goes to the next finished picture, a wheel can stop anywhere, and `Let it play` turns the pages by itself |
| `src/norm.js` | Norm: joints, poses, the wobble, the suit |
| `src/itsy.js` | Itsy: a glass bauble with gold wire legs and wings made of fir trees |
| `src/lights.js` | The string of lights: loader, menu, curtain |
| `src/audio.js` | The music box and every small sound, made in the browser |
| `src/scenes/` | One file per scene |
| `src/papers.js` | The wallpapers |
| `src/save.js` | Saving a picture on a phone, on a computer, and inside apps that block downloads |
| `src/gift.js` | Turns a wrapped present into a link and back |
| `src/credits.js` | The names in the credits window |

No animation library, no 3D library. About 75 KB of code, 0.9 MB before the story starts.

## The photographs

From Flickr, under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). All were cut out of their backgrounds and some were recoloured.

- The red bauble: [JD Hancock](https://www.flickr.com/photos/jdhancock/4234286039)
- Father Christmas in the fog: [Matti Mattila](https://www.flickr.com/photos/mattimattila/8303410686)
- The snowman in the fog: [Ian Mackinnon](https://www.flickr.com/photos/ianmackinnon/3248740854)
- The gingerbread man: [jules](https://www.flickr.com/photos/stone-soup/8230295699)
- The huskies: [Femundløpet Presse](https://www.flickr.com/photos/femundlopet/8437748399)
- The pile of presents: [Queen Bee](https://www.flickr.com/photos/queenbeebh/8179594890)
- The present with the daisy: [skyandsea876](https://www.flickr.com/photos/53384435@N06/4979311874)
- The satin and the bow: [Personal Creations](https://www.flickr.com/photos/personalcreations/18688927645)

From [Unsplash](https://unsplash.com/license):

- The foggy firs: [Markus Spiske](https://unsplash.com/photos/JXZYAWCFBbI)
- The red shore: [Justin Snyder](https://unsplash.com/photos/Icu62Kz8K18)
- The corner building: [Devon Wilson](https://unsplash.com/photos/j7fh2iL20IA)
- The blood moon: [Bryan Goff](https://unsplash.com/photos/ULo-nXncq0I)
- The ledge: [Jackson Jost](https://unsplash.com/photos/esOC8MkpLPA)
- The rope: [Ijaz Rafi](https://unsplash.com/photos/L4hg5o67jdw)
- The robin: [Octopus _landes](https://unsplash.com/photos/ViUUsCw-3II)
- The ball of wool: [Philip Estrada](https://unsplash.com/photos/vJr3t39a0xw)
- The snowman with the camera: [Cristiano Firmani](https://unsplash.com/photos/3D1ExKTAEvA)
- The dog with the list: [FLOUFFY](https://unsplash.com/photos/qEO5MpLyOks)
- The pick-up trucks: [Filip Bunkens](https://unsplash.com/photos/S07WZ4ESDro)
- The pug: [Karin Hiselius](https://unsplash.com/photos/9VkueYH5qic)
- The star biscuits: [Anna Tukhfatullina](https://unsplash.com/photos/P559qKtbcno)
- The mug and the red jumper: [Sincerely Media](https://unsplash.com/photos/N4_O3dYOP-8)
- The cat under the blanket: [Mikhail Vasilyev](https://unsplash.com/photos/NodtnCsLdTE)
- The fir wrapping paper: [Nikola Markelov](https://unsplash.com/photos/tGxUd0kVbRk)
- The red mug at the table: [Nathan Dumlao](https://unsplash.com/photos/ozVQrfENFOs)
- The red sleeve: [Morgan Rovang](https://unsplash.com/photos/SO4ZKEdRstw)
- The sunrise: [John Adams](https://unsplash.com/photos/n3VWZXx5n9I)
- A lit window: [Element5 Digital](https://unsplash.com/photos/hS6hv49wyqM)
- The fairy lights: [Viktor Bystrov](https://unsplash.com/photos/Uk1SbrLWe7M)

Also from Unsplash, under the same licence. The photographer was not in the index I searched, so here is the address of the original file instead:

- The living room and the branch: [photo-1482517967863-00e15c9b44be](https://images.unsplash.com/photo-1482517967863-00e15c9b44be)
- The skyline: [photo-1514565131-fce0801e5785](https://images.unsplash.com/photo-1514565131-fce0801e5785)
- The trees that became wings: [photo-1494825514961-674db1ac2700](https://images.unsplash.com/photo-1494825514961-674db1ac2700)
- The snowy avenue: [photo-1516431883659-655d41c09bf9](https://images.unsplash.com/photo-1516431883659-655d41c09bf9)
- The teddy: [photo-1543886151-3bc2b944c718](https://images.unsplash.com/photo-1543886151-3bc2b944c718)
- The dog in the red coat: [photo-1608096299210-db7e38487075](https://images.unsplash.com/photo-1608096299210-db7e38487075)
- The round table: [photo-1563521407646-ae34f9235cd7](https://images.unsplash.com/photo-1563521407646-ae34f9235cd7)
- The white mug: [photo-1514228742587-6b1558fcca3d](https://images.unsplash.com/photo-1514228742587-6b1558fcca3d)
- The wall: [photo-1515895309288-a3815ab7cf81](https://images.unsplash.com/photo-1515895309288-a3815ab7cf81)
- The candy canes: [photo-1541774995-47504d7c9f78](https://images.unsplash.com/photo-1541774995-47504d7c9f78)
- The park: [photo-1477601263568-180e2c6d046e](https://images.unsplash.com/photo-1477601263568-180e2c6d046e)
- The fireplaces: [photo-1619371455629-84aec3771d79](https://images.unsplash.com/photo-1619371455629-84aec3771d79)
- The cream knit: [photo-1434389677669-e08b4cac3105](https://images.unsplash.com/photo-1434389677669-e08b4cac3105)
- The night sky: [photo-1517824806704-9040b037703b](https://images.unsplash.com/photo-1517824806704-9040b037703b)
- The lights behind your present: [photo-1512474932049-78ac69ede12c](https://images.unsplash.com/photo-1512474932049-78ac69ede12c)

The tune is *Shchedryk* by Mykola Leontovych, written in 1916. You know it as Carol of the Bells.

Norm and Itsy are original characters, drawn for this site.
