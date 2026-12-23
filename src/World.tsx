import { useEffect, useRef } from "react";
import { Ticker } from "pixi.js";

// Orthographic blocks. The two ground axes project at opposite slopes.
function build(
  c: CanvasRenderingContext2D,
  level: number,
  shop: number,
  inside: boolean,
) {
  let seed = 371 + shop;
  const rnd = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const point = (a: number, b: number, z = 0) => [
    450 + a - b,
    228 + (a + b) * 0.46 - z,
  ];
  function poly(color: string, ...pts: number[][]) {
    c.fillStyle = color;
    c.beginPath();
    pts.forEach(([x, y]) => c.lineTo(x, y));
    c.closePath();
    c.fill();
  }
  function tile(
    a: number,
    b: number,
    w: number,
    d: number,
    color: string,
    z = 0,
  ) {
    poly(
      color,
      point(a, b, z),
      point(a + w, b, z),
      point(a + w, b + d, z),
      point(a, b + d, z),
    );
  }
  function block(
    a: number,
    b: number,
    w: number,
    d: number,
    z: number,
    h: number,
    top: string,
    left: string,
    right: string,
  ) {
    const x = a + w,
      y = b + d,
      u = z + h;
    poly(left, point(a, y, z), point(x, y, z), point(x, y, u), point(a, y, u));
    poly(right, point(x, b, z), point(x, y, z), point(x, y, u), point(x, b, u));
    tile(a, b, w, d, top, u);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 7);
    c.fillStyle = color;
    c.fill();
  }
  function tree(a: number, b: number, r: number) {
    const [x, y] = point(a, b);
    oval(x + 6, y, r * 1.15, r * 0.46, "#24473636");
    block(a - 4, b - 4, 9, 9, 0, r * 1.5, "#976445", "#916244", "#644934");
    const tint = rnd() > 0.5;
    for (let j = 0; j < 3; j++) {
      const w = r * (1 - j * 0.22) * 0.67;
      block(
        a - w,
        b - w,
        w * 2,
        w * 2,
        r * (0.63 + j * 0.54),
        r * 0.7,
        tint ? "#c8e76c" : "#93db75",
        tint ? "#93c950" : "#61bb69",
        tint ? "#5ba451" : "#379263",
      );
    }
  }
  function bushes(a: number, b: number, n: number) {
    for (let j = 0; j < n; j++) {
      const h = 13 + rnd() * 15;
      block(a + j * 17, b, 18, 19, 0, h, "#98d558", "#64b355", "#418f58");
      if (j % 2 === 0) {
        const [x, y] = point(a + j * 17 + 8, b + 10, h);
        oval(x, y, 4, 3, "#fff0a3");
      }
    }
  }
  function lamp(a: number, b: number) {
    block(a, b, 7, 7, 0, 13, "#53676a", "#42545c", "#30434d");
    block(a + 2, b + 2, 3, 3, 13, 61, "#546369", "#475a61", "#2c4246");
    block(a - 3, b - 3, 13, 13, 74, 17, "#fff0b0", "#fff8ca", "#ffd066");
    block(a - 5, b - 5, 17, 17, 91, 4, "#537074", "#365457", "#29484c");
    block(a, b, 7, 7, 95, 5, "#688183", "#47636a", "#32505a");
  }
  c.fillStyle = shop ? "#bcd987" : "#abd97d";
  c.fillRect(0, 0, 900, 520);
  for (let i = 0; i < 4500; i++) {
    const x = rnd() * 900,
      y = rnd() * 520;
    c.fillStyle = ["#8aca68", "#c3e679", "#eef5ac", "#99d275"][i % 4];
    c.fillRect(x, y, 2 + rnd() * 6, 2);
  }
  for (const a of [-345, 255]) {
    tile(a, -750, 107, 1500, "#e6dcca");
    tile(a + 8, -750, 91, 1500, "#829399");
    for (let i = -700; i < 700; i += 52) tile(a + 52, i, 3, 25, "#e9e3cb");
  }
  tile(-650, 216, 1300, 125, "#f6ebd9");
  tile(-650, 224, 1300, 109, "#89989f");
  for (let i = -650; i < 650; i += 50) tile(i, 277, 27, 3, "#fff6da");
  for (let j = 0; j < 8; j++) tile(128, 232 + j * 12, 35, 6, "#fff9dd");
  for (let i = 0; i < 30; i++)
    tree(-218 + rnd() * 450, -230 - rnd() * 80, 23 + rnd() * 28);
  for (let i = 0; i < 12; i++) tree(-401, -100 + i * 37, 27 + rnd() * 27);
  for (let i = 0; i < 13; i++) tree(405, -200 + i * 29, 31 + rnd() * 23);
  for (let a = -230; a < 230; a += 35)
    for (let b = -170; b < 215; b += 35) {
      tile(a, b, 35.4, 35.4, "#d3c6ae");
      tile(a, b, 34, 34, rnd() < 0.4 ? "#eadcc4" : "#f2e6cf");
    }
  bushes(-217, -133, 25);
  bushes(-220, 30, 5);
  tree(-182, -48, 50);
  tree(-200, 78, 39);
  tree(159, -134, 46);
  tree(207, -63, 41);
  lamp(-201, 178);
  lamp(205, 164);
  const w = [90, 112, 131, 134][level],
    d = level ? 85 : 66,
    h = level ? 114 : 97;
  const red = shop ? "#4288ce" : "#ea5437",
    dark = shop ? "#27558c" : "#ae3727",
    light = shop ? "#7bc2ef" : "#ff8960";
  tile(-w + 18, -d - 21, 2 * w + 12, 2 * d + 28, "#50332138");
  block(-w, -d, 2 * w, 2 * d, 0, 10, "#d8af80", "#b98861", "#956444");
  if (inside) {
    // Cutaway view. Keep both rear walls and make the aisles visible.
    block(-w, -d, 2 * w, 6, 10, h - 10, "#fff4ca", "#ffd898", "#df9756");
    block(-w, -d, 6, 2 * d, 10, h - 10, "#fff4ca", "#ffd898", "#df9756");
    for (let a = -w + 8; a < w - 9; a += 17)
      for (let b = -d + 7; b < d - 9; b += 17)
        tile(
          a,
          b,
          17,
          17,
          Math.round((a + b + w + d - 15) / 17) % 2 ? "#f4d5a9" : "#fff0cd",
          10,
        );
    function rack(a: number, b: number, width: number, count: number) {
      block(a, b, width, 4, 10, 25 * count, "#946445", "#875539", "#694129");
      for (let j = 0; j < count; j++) {
        block(
          a,
          b + 4,
          width,
          14,
          10 + j * 25,
          4,
          "#ffcf87",
          "#d68648",
          "#a96432",
        );
        for (let x = 3; x < width - 6; x += 10)
          block(
            a + x,
            b + 8,
            7,
            8,
            14 + j * 25,
            9 + rnd() * 9,
            "#fff9c9",
            ["#fa6945", "#56b296", "#86bceb", "#ffc242"][
              Math.floor(x / 30 + j) % 4
            ],
            "#965c47",
          );
      }
    }
    rack(-w + 10, -d + 6, 2 * w - 18, 3);
    rack(-w + 16, -5, w - 18, 2);
    rack(32, -5, w - 40, 2);
    block(w - 53, d - 22, 52, 18, 10, 24, "#fb9660", "#ce5337", "#9c4433");
    block(w - 35, d - 18, 18, 12, 34, 11, "#f5f1dc", "#4f5b5c", "#687d85");
  } else {
    block(-w, -d, 2 * w, 2 * d, 10, h - 10, "#f7d395", "#ffdf9e", "#ecae69");
    for (let j = 0; j < 3; j++) {
      const b = -d + 9 + (j * (2 * d - 14)) / 3,
        span = (2 * d - 14) / 3 - 6;
      block(w, b, 3, span, 24, 58, "#674735", "#946744", "#825535");
      block(w + 3, b + 3, 1, span - 6, 28, 50, "#285268", "#4d7c85", "#478593");
      block(
        w + 4,
        b + 5,
        1,
        span - 10,
        54,
        22,
        "#8acecd",
        "#a9dfdb",
        "#75b9c3",
      );
      block(w + 5, b - 1, 4, span + 2, 21, 4, "#ffeece", "#dfb777", "#cd9058");
    }
    for (let j = 0; j < 2; j++) {
      const a = -w + 9 + j * (w + 20),
        span = w - 29;
      block(a, d, span, 3, 19, 60, "#99643f", "#714634", "#603c29");
      block(a + 3, d + 3, span - 6, 2, 22, 54, "#9de1db", "#316772", "#244d56");
      for (let l = 0; l < 2; l++) {
        block(
          a + 4,
          d + 5,
          span - 9,
          1,
          25 + l * 16,
          3,
          "#efc675",
          "#e0a362",
          "#996032",
        );
        for (let n = 0; n < (span - 15) / 9; n++)
          block(
            a + 6 + n * 9,
            d + 5,
            6,
            2,
            28 + l * 16,
            6 + rnd() * 6,
            "#ffe4a1",
            ["#ffd165", "#ff9164", "#c1ee8a", "#f9f2d8"][Math.floor(rnd() * 4)],
            "#c8954f",
          );
      }
      block(a + 4, d + 5, span - 9, 1, 56, 17, "#baf4ef", "#89d8d9", "#44767b");
      block(a - 2, d, span + 4, 10, 16, 5, "#fff3cd", "#f1b768", "#bd7649");
    }
    block(-22, d, 44, 5, 6, 74, "#684734", "#583c30", "#4f392b");
    block(-18, d + 5, 36, 1, 8, 67, "#538889", "#294755", "#38636a");
    block(-26, d + 1, 52, 16, 0, 6, "#fff0d9", "#ceb695", "#aa927e");
    block(-w - 6, -d - 6, 2 * w + 12, 2 * d + 12, h, 11, light, red, dark);
    block(-w, -d, 2 * w, 2 * d, h + 11, 8, "#fff1cb", "#ffca86", "#e7a05e");
    tile(-w + 7, -d + 7, 2 * w - 14, 2 * d - 14, "#eaba83", h + 19);
    for (let j = 0; j < level; j++) {
      block(
        24 + j * 29,
        -45,
        24,
        32,
        h + 19,
        15,
        "#fff7df",
        "#d4c5ac",
        "#ab998a",
      );
      for (let v = 0; v < 4; v++)
        block(
          28 + j * 29 + v * 5,
          -13,
          2,
          1,
          h + 21,
          10,
          "#69777c",
          "#676c6e",
          "#686868",
        );
    }
    const count = level ? 17 : 13;
    for (let j = 0; j < count; j++) {
      const a = -w + (j * 2 * w) / count,
        b = a + (2 * w) / count + 0.4;
      poly(
        j % 2 ? "#fff5d9" : light,
        point(a, d, h),
        point(b, d, h),
        point(b, d + 27, h - 18),
        point(a, d + 27, h - 18),
      );
      block(
        a,
        d + 26,
        b - a,
        2,
        h - 30,
        12,
        j % 2 ? "#ffedc2" : red,
        j % 2 ? "#fff3cf" : red,
        j % 2 ? "#ecc189" : dark,
      );
    }
    // Shop sign in the plane of the facade.
    block(-63, d - 15, 126, 8, h + 12, 37, "#fff2bb", "#fff9df", "#d59b59");
    const [x, y] = point(-60, d - 6, h + 21);
    c.save();
    c.transform(1, 0.46, 0, 1, x, y);
    c.font = '1000 25px "Nunito Variable",sans-serif';
    c.fillStyle = "#13513f";
    c.fillText("ЛАВКА", 10, 0, 105);
    c.restore();
  }
  for (let n = 0; n < 3; n++) {
    const a = -w - 8 + n * 25,
      b = d + 22;
    block(a, b, 23, 19, 0, 16, "#b27641", "#ce8d51", "#8c5d33");
    for (let j = 0; j < 9; j++) {
      const [x, y] = point(
        a + 4 + (j % 3) * 6,
        b + 4 + Math.floor(j / 3) * 6,
        19,
      );
      oval(x, y, 5, 4, ["#f75135", "#ffbc31", "#91c742"][n]);
    }
  }
  bushes(w - 34, d + 11, 3);
  bushes(w + 8, 25, 4);
  tree(198, 54, 38);
  for (let i = -20; i < 380; i += 55)
    tree(i, 385 + rnd() * 48, 29 + rnd() * 25);
  return { block, point, oval, d };
}
export default function World({
  level,
  shop,
  h,
  delivery,
  sale,
  inside,
}: {
  inside: boolean;
  level: number;
  shop: number;
  h: number;
  delivery: number;
  sale: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const event = useRef({ delivery, sale, h });
  event.current = { delivery, sale, h };
  useEffect(() => {
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    c.setTransform(2, 0, 0, 2, 0, 0);
    const { block, point, oval, d } = build(c, level, shop, inside);
    const bg = document.createElement("canvas");
    bg.width = 1800;
    bg.height = 1040;
    bg.getContext("2d")!.drawImage(canvas, 0, 0);
    const ticker = new Ticker();
    ticker.maxFPS = 30;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    ticker.add(() => {
      const t = performance.now(),
        time = reduced ? 1000 : t;
      c.drawImage(bg, 0, 0, 900, 520);
      function person(a: number, b: number, j: number) {
        const [x, y] = point(a, b);
        oval(x, y, 12, 6, "#273d4638");
        const bounce = Math.sin(time / 115 + j * 4);
        for (let f = 0; f < 2; f++)
          block(
            a - 6 + f * 7,
            b - 2,
            5,
            6,
            Math.max(0, bounce * (f ? 3 : -3)),
            11,
            "#37475b",
            "#36435c",
            "#28394c",
          );
        block(
          a - 6,
          b - 5,
          13,
          11,
          10,
          15,
          "#fff0bd",
          ["#ff714c", "#fdb734", "#4988cd", "#8764b2", "#56ac91"][j % 5],
          "#435e70",
        );
        block(a - 6, b - 6, 13, 13, 25, 13, "#e5a068", "#ffce97", "#da9b63");
        block(
          a - 7,
          b - 7,
          15,
          15,
          34,
          6,
          j % 2 ? "#704735" : "#473d41",
          j % 2 ? "#855237" : "#474142",
          "#3a3034",
        );
        if (j % 3 === 1)
          block(a + 7, b, 7, 7, 5, 10, "#fff5ca", "#ffd46e", "#d59532");
      }
      for (let j = 0; j < 4 + level; j++)
        person(
          (((time * (j % 2 ? 1 : -1)) / 68 + 5000 + j * 111) % 440) - 220,
          146 + ((j * 37) % 62),
          j,
        );
      if (inside) {
        person(14, Math.sin(time / 1900) * 35, 3);
        person(Math.sin(time / 1600) * 47 - 15, 31, 4);
        person(55, d - 37, 1);
      } else person(0, d + 15, 2);
      const dt = t - event.current.delivery;
      if (dt < 5000) {
        const a =
          Math.min(47, -215 + dt * 0.24) + Math.max(0, dt - 3500) * 0.45;
        for (const u of [8, 61]) {
          const [x, y] = point(a + u, 263, 8);
          oval(x, y, 10, 10, "#293949");
          oval(x, y, 4, 4, "#cedada");
        }
        block(a, 230, 55, 34, 12, 41, "#fffcea", "#fff3d8", "#e4d4b9");
        block(a + 55, 230, 23, 34, 12, 30, "#ff9569", "#f66038", "#cf462a");
        block(a + 58, 264, 16, 1, 27, 11, "#fff", "#355b6b", "#274354");
      }
      if (event.current.h > 8) {
        c.fillStyle = "rgba(50,40,108," + (event.current.h - 8) * 0.13 + ")";
        c.fillRect(0, 0, 900, 520);
      }
      const s = t - event.current.sale;
      if (s < 1400) {
        c.save();
        c.globalAlpha = 1 - s / 1400;
        c.font = "900 24px sans-serif";
        c.fillStyle = "#114938";
        c.fillText("+ ₽", 350, 200 - s / 18);
        c.restore();
      }
    });
    ticker.start();
    return () => ticker.destroy();
  }, [level, shop, inside]);
  return (
    <canvas
      ref={ref}
      width="1800"
      height="1040"
      aria-label="Улица и покупатели у прилавка"
    />
  );
}
