"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import { popButton } from "@/lib/pop";

type HeroCharmsProps = {
  title: string;
  text: string;
};

// All places are measured on a drawing board of this size
const boardWidth = 1200;
const boardHeight = 580;
// How close a charm must be dropped to jump into a hole
const snapDistance = 55;

type Point = { x: number; y: number };

const holes: Point[] = [
  { x: 419, y: 302 }, { x: 510, y: 307 }, { x: 600, y: 309 },
  { x: 690, y: 307 }, { x: 781, y: 302 }, { x: 464, y: 368 },
  { x: 554, y: 372 }, { x: 646, y: 372 }, { x: 736, y: 368 },
  { x: 419, y: 429 }, { x: 510, y: 434 }, { x: 600, y: 436 },
  { x: 690, y: 434 }, { x: 781, y: 429 },
];

type Charm = {
  file: string;
  name: string;
  tilt: number;
  // A charm starts in a hole, or loose beside the bag
  hole?: number;
  place?: Point;
};

const charms: Charm[] = [
  { file: "flower", name: "وردة", tilt: -6, hole: 1 },
  { file: "letter", name: "حرف الضاد", tilt: 4, hole: 2 },
  { file: "duck", name: "بطة", tilt: -8, hole: 5 },
  { file: "glasses", name: "نظارة", tilt: 6, hole: 7 },
  { file: "coffee", name: "قهوة", tilt: -6, hole: 9 },
  { file: "warn", name: "لافتة", tilt: -5, hole: 11 },
  { file: "star", name: "نجمة", tilt: 8, hole: 13 },
  { file: "cat", name: "بسة", tilt: 5, hole: 8 },
  { file: "cherry", name: "كرز", tilt: 8, place: { x: 245, y: 335 } },
  { file: "olive", name: "غصن زيتون", tilt: -10, place: { x: 110, y: 300 } },
  { file: "orange", name: "برتقالة", tilt: -8, place: { x: 175, y: 430 } },
  { file: "heart", name: "قلب", tilt: -10, place: { x: 75, y: 455 } },
  { file: "bow", name: "فيونكة", tilt: 8, place: { x: 275, y: 520 } },
  { file: "yarn", name: "كرة صوف", tilt: 0, place: { x: 140, y: 545 } },
];

const firstLoose = charms.findIndex((charm) => charm.place);

// Where a charm is now: in a hole, dropped somewhere, or in its first place
type Spot = { hole?: number; point?: Point };

const startSpots: Spot[] = charms.map(({ hole }) => ({ hole }));

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export default function HeroCharms({ title, text }: HeroCharmsProps) {
  const [spots, setSpots] = useState(startSpots);
  const [dragged, setDragged] = useState<number | null>(null);

  function moveCharm(index: number, spot: Spot) {
    setSpots((current) =>
      current.map((item, position) => (position === index ? spot : item)),
    );
  }

  // The closest hole that has no other charm in it
  function findFreeHole(index: number, point: Point, farthest = Infinity) {
    let best: number | undefined;
    holes.forEach((hole, position) => {
      const isTaken = spots.some(
        (spot, owner) => owner !== index && spot.hole === position,
      );
      const away = distance(hole, point);
      if (isTaken || away > farthest) return;
      if (best === undefined || away < distance(holes[best], point)) {
        best = position;
      }
    });
    return best;
  }

  function startDrag(index: number, event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const charm = event.currentTarget;
    const board = charm.parentElement!.getBoundingClientRect();
    const box = charm.getBoundingClientRect();
    // Keeps the charm under the finger where it was picked up
    const offsetX = event.clientX - (box.left + box.width / 2);
    const offsetY = event.clientY - (box.top + box.height / 2);
    const start = { x: event.clientX, y: event.clientY };
    let point: Point | undefined;

    charm.setPointerCapture(event.pointerId);

    charm.onpointermove = (move) => {
      // A small shake is still a tap
      if (!point && distance(start, { x: move.clientX, y: move.clientY }) < 6) {
        return;
      }
      point = {
        x: ((move.clientX - offsetX - board.left) / board.width) * boardWidth,
        y: ((move.clientY - offsetY - board.top) / board.height) * boardHeight,
      };
      setDragged(index);
      moveCharm(index, { point });
    };

    charm.onpointerup = charm.onpointercancel = () => {
      charm.onpointermove = charm.onpointerup = charm.onpointercancel = null;
      setDragged(null);
      if (!point) return;

      const hole = findFreeHole(index, point, snapDistance);
      moveCharm(index, hole === undefined ? { point } : { hole });
      popButton(charm.firstElementChild as HTMLElement);
      // The browser also sends a click after a drag, and this drops it
      charm.dataset.dragged = "true";
      setTimeout(() => delete charm.dataset.dragged, 50);
    };
  }

  // A tap or the Enter key: puts a loose charm on the bag, or takes it back
  function handleClick(index: number, button: HTMLButtonElement) {
    if (button.dataset.dragged) return;
    popButton(button.firstElementChild as HTMLElement);

    const { place } = charms[index];
    const spot = spots[index];
    if (spot.hole === undefined) {
      const hole = findFreeHole(index, spot.point ?? place ?? holes[0]);
      if (hole !== undefined) moveCharm(index, { hole });
    } else if (place) {
      moveCharm(index, {});
    }
  }

  return (
    <section className="relative mx-auto max-w-[75rem] overflow-x-clip pb-6 pt-8 text-center md:pt-6 md:text-start lg:pb-10">
      <div className="px-4 lg:absolute lg:end-auto lg:start-6 lg:top-32 xl:start-10 lg:w-72 lg:px-0 xl:w-80">
        <h1 className="text-balance text-4xl font-bold leading-snug md:text-center md:text-5xl md:leading-snug lg:text-start xl:text-6xl xl:leading-snug">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-muted md:text-center lg:mx-0 lg:text-start">
          {text}
        </p>
        <div className="mt-5 md:text-center lg:text-start">
          <a
            href="#new"
            className="inline-block rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
          >
            تسوّقي الآن
          </a>
        </div>
      </div>

      <p className="mt-5 text-center text-sm leading-6 text-muted lg:absolute lg:end-10 lg:top-40 lg:mt-0 lg:w-48 lg:text-base lg:leading-7">
        اسحبي أي تشارم
        <br />
        وحطّيه على الحقيبة
      </p>

      {/* On small screens the board is wider than the page, so the bag is big */}
      <div
        dir="ltr"
        className="charm-board relative mx-[-50%] aspect-[1200/580] w-[200%] sm:mx-[-25%] sm:w-[150%] lg:mx-0 lg:w-full"
      >
        <Image
          src="/charms/bag.webp"
          alt="حقيبة حمرا عليها تشارمز"
          width={1040}
          height={1074}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 534px, 90vw"
          draggable={false}
          className="absolute left-[27.78%] top-[3.45%] h-auto w-[44.43%] drop-shadow-xl"
        />
        {charms.map((charm, index) => {
          const spot = spots[index];
          const point =
            (spot.hole === undefined ? spot.point : holes[spot.hole]) ??
            charm.place!;
          const isHome = spot.hole === undefined && !spot.point;

          return (
            <button
              key={charm.file}
              type="button"
              aria-label={
                spot.hole === undefined
                  ? `حطّي ${charm.name} على الحقيبة`
                  : charm.name
              }
              onPointerDown={(event) => startDrag(index, event)}
              onClick={(event) => handleClick(index, event.currentTarget)}
              className={`charm ${isHome ? "charm-home" : ""} ${
                dragged === index ? "charm-dragged" : ""
              }`}
              style={
                {
                  "--x": `${(point.x / boardWidth) * 100}%`,
                  "--y": `${(point.y / boardHeight) * 100}%`,
                  // On phones, the loose charms wait in a row under the bag
                  "--row": index - firstLoose,
                  "--tilt": `${charm.tilt}deg`,
                  "--delay": `${0.3 + index * 0.14}s`,
                } as CSSProperties
              }
            >
              <Image
                src={`/charms/${charm.file}.webp`}
                alt=""
                width={240}
                height={240}
                loading="eager"
                sizes="110px"
                draggable={false}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
