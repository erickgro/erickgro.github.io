/* Scenes of a reel, read from its script (.txt), for the desktop scrubber. Format and rules: DECISIONS.md §8, "Scenes".
   A video has scenes only if RR.VIDEOS gives it a `guion` path: the others request nothing.
   All or nothing: a script that can't be trusted leaves the plain bar, with a console.warn saying why. */
(function () {
  const { useState, useEffect } = React;

  const STAMP = '(\\d{1,3}):([0-5]\\d(?:[.,]\\d+)?)';
  const TIMES = new RegExp('^' + STAMP + '\\s*[-–—]\\s*' + STAMP + '$');
  const secs = (m, s) => Number(m) * 60 + Number(s.replace(',', '.'));
  /* the description up to its first sign followed by a space or the end ("0.2–1.5" and "NOM-127" stay whole), or up to any "(" */
  const titleOf = (line) => line.split(/\(|[,;:.…](?=\s|$)|\s[-–—](?=\s)/)[0].trim();

  /* text -> [{ n, start, end, title }]. A block is found by its line of times; the line after it is the description. Throws the reason. */
  RR.parseScenes = function (text) {
    const lines = String(text).replace(/^\uFEFF/, '').split(/\r\n?|\n/).map((l) => l.trim());
    const scenes = [];
    lines.forEach((line, i) => {
      const m = TIMES.exec(line);
      if (!m) return;
      const n = scenes.length + 1, start = secs(m[1], m[2]), end = secs(m[3], m[4]), prev = scenes[n - 2];
      const title = lines[i + 1] && !TIMES.test(lines[i + 1]) ? titleOf(lines[i + 1]) : '';
      if (!title) throw new Error(`la escena ${n} no tiene descripción`);
      if (end <= start) throw new Error(`la escena ${n} termina antes de empezar`);
      if (prev && start < prev.end - 0.001) throw new Error(`la escena ${n} se solapa con la anterior o está desordenada`);
      // a hole means a block was not recognised (a mistyped line of times)
      if (start - (prev ? prev.end : 0) > 0.5) throw new Error(`falta un tramo antes de la escena ${n} (o los tiempos están desordenados)`);
      scenes.push({ n, start, end, title });
    });
    if (!scenes.length) throw new Error('no hay líneas de tiempos');
    return scenes;
  };

  /* the script must be of this cut of the video; the last scene then reaches the real end */
  RR.fitScenes = function (scenes, dur) {
    const last = scenes[scenes.length - 1];
    if (Math.abs(last.end - dur) > 1 || last.start >= dur) throw new Error(`el guion termina en ${last.end} s y el video dura ${dur.toFixed(2)} s`);
    return scenes.map((s) => (s === last ? { ...s, end: dur } : s));
  };

  RR.sceneAt = (scenes, t) => scenes.reduce((found, s) => (t >= s.start ? s : found), scenes[0]);

  const files = {};   // one request per script
  const warned = {};
  const warn = (path, e) => { if (!warned[path]) { warned[path] = true; console.warn(`Sin escenas (${path}): ${e.message}`); } };
  const load = (path) => files[path] || (files[path] = fetch(RR.src(path))
    .then((r) => (r.ok ? r.text() : Promise.reject(new Error('HTTP ' + r.status))))
    .then(RR.parseScenes)
    .catch((e) => { warn(path, e); return null; }));

  /* the scenes of the reel on screen, or null (no script, still loading, or not trusted). `dur` = the video's real duration. */
  RR.useScenes = function (media, dur) {
    const path = (media && media.guion) || null;
    const [got, setGot] = useState(null);
    useEffect(() => {
      if (!path) return undefined;
      let live = true;
      load(path).then((scenes) => { if (live) setGot({ path, scenes }); });
      return () => { live = false; };
    }, [path]);
    return React.useMemo(() => {
      if (!got || got.path !== path || !got.scenes || !dur) return null;
      try { return RR.fitScenes(got.scenes, dur); } catch (e) { warn(path, e); return null; }
    }, [got, path, dur]);
  };
})();
