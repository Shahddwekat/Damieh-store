"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import ShopNowButton from "@/components/ShopNowButton";
import { popButton } from "@/lib/pop";

type HeroCharmsProps = {
  item: "bag" | "case";
  title: string;
  text: string;
};

// All places are measured on a drawing board of this size
const boardWidth = 1200;
const boardHeight = 580;
// Two charms closer than this would cover each other
const charmSpace = 50;

type Point = { x: number; y: number };

type Charm = {
  file: string;
  name: string;
  tilt: number;
  // A charm starts on one of the item's spots, or loose beside it
  spot?: number;
  place?: Point;
};

type Item = {
  file: string;
  name: string;
  alt: string;
  width: number;
  height: number;
  className: string;
  // How close a charm must be dropped to jump to a spot. The bag has holes.
  // On the case, a charm stays where it was dropped.
  snapDistance: number;
  spots: Point[];
  charms: Charm[];
};

const looseCharms: Charm[] = [
  { file: "cherry", name: "كرز", tilt: 8, place: { x: 245, y: 335 } },
  { file: "olive", name: "غصن زيتون", tilt: -10, place: { x: 110, y: 300 } },
  { file: "orange", name: "برتقالة", tilt: -8, place: { x: 175, y: 430 } },
  { file: "heart", name: "قلب", tilt: -10, place: { x: 75, y: 455 } },
  { file: "bow", name: "فيونكة", tilt: 8, place: { x: 275, y: 520 } },
];

const items: Record<HeroCharmsProps["item"], Item> = {
  bag: {
    file: "bag",
    name: "الحقيبة",
    alt: "حقيبة حمرا عليها تشارمز",
    width: 1040,
    height: 1074,
    className: "left-[27.78%] top-[3.45%] w-[44.43%]",
    snapDistance: 55,
    spots: [
      { x: 419, y: 302 }, { x: 510, y: 307 }, { x: 600, y: 309 },
      { x: 690, y: 307 }, { x: 781, y: 302 }, { x: 464, y: 368 },
      { x: 554, y: 372 }, { x: 646, y: 372 }, { x: 736, y: 368 },
      { x: 419, y: 429 }, { x: 510, y: 434 }, { x: 600, y: 436 },
      { x: 690, y: 434 }, { x: 781, y: 429 },
    ],
    charms: [
      { file: "flower", name: "وردة", tilt: -6, spot: 1 },
      { file: "letter", name: "حرف الضاد", tilt: 4, spot: 2 },
      { file: "duck", name: "بطة", tilt: -8, spot: 5 },
      { file: "glasses", name: "نظارة", tilt: 6, spot: 7 },
      { file: "coffee", name: "قهوة", tilt: -6, spot: 9 },
      { file: "warn", name: "لافتة", tilt: -5, spot: 11 },
      { file: "star", name: "نجمة", tilt: 8, spot: 13 },
      { file: "cat", name: "بسة", tilt: 5, spot: 8 },
      ...looseCharms,
      { file: "yarn", name: "كرة صوف", tilt: 0, place: { x: 140, y: 545 } },
    ],
  },
  case: {
    file: "case",
    name: "الكفر",
    alt: "كفر موبايل زهري عليه تشارمز",
    width: 800,
    height: 1240,
    className: "left-[34.95%] top-[1.38%] w-[30.11%]",
    snapDistance: 0,
    spots: [
      { x: 691, y: 106 },
      { x: 684, y: 188 },
      { x: 541, y: 245 },
      { x: 662, y: 270 },
      { x: 534, y: 329 },
      { x: 655, y: 354 },
      { x: 526, y: 414 },
      { x: 648, y: 437 },
      { x: 519, y: 494 },
      { x: 637, y: 511 },
    ],
    charms: [
      { file: "star", name: "نجمة", tilt: 10, spot: 0 },
      { file: "letter", name: "حرف الضاد", tilt: -4, spot: 2 },
      { file: "flower", name: "وردة", tilt: 8, spot: 3 },
      { file: "cat", name: "بسة", tilt: 6, spot: 5 },
      { file: "coffee", name: "قهوة", tilt: -8, spot: 6 },
      ...looseCharms,
    ],
  },
};

// Where a charm is now: on a spot, dropped somewhere, or in its first place
type Position = { spot?: number; point?: Point };

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export default function HeroCharms({ item, title, text }: HeroCharmsProps) {
  const { charms, spots, snapDistance, ...picture } = items[item];
  const looseCount = charms.filter((charm) => charm.place).length;
  const firstLoose = charms.length - looseCount;

  const [positions, setPositions] = useState<Position[]>(() =>
    charms.map(({ spot }) => ({ spot })),
  );
  const [dragged, setDragged] = useState<number | null>(null);

  function moveCharm(index: number, position: Position) {
    setPositions((current) =>
      current.map((old, place) => (place === index ? position : old)),
    );
  }

  function getPoint(index: number): Point {
    const { spot, point } = positions[index];
    return (spot === undefined ? point : spots[spot]) ?? charms[index].place!;
  }

  // The closest spot that no other charm covers
  function findFreeSpot(index: number, point: Point, farthest = Infinity) {
    let best: number | undefined;
    spots.forEach((spot, place) => {
      const isTaken = charms.some(
        (_, other) =>
          other !== index && distance(getPoint(other), spot) < charmSpace,
      );
      const away = distance(spot, point);
      if (isTaken || away > farthest) return;
      if (best === undefined || away < distance(spots[best], point)) {
        best = place;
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

      const spot = findFreeSpot(index, point, snapDistance);
      moveCharm(index, spot === undefined ? { point } : { spot });
      popButton(charm.firstElementChild as HTMLElement);
      // The browser also sends a click after a drag, and this drops it
      charm.dataset.dragged = "true";
      setTimeout(() => delete charm.dataset.dragged, 50);
    };
  }

  // A tap or the Enter key: puts a loose charm on the item, or takes it back
  function handleClick(index: number, button: HTMLButtonElement) {
    if (button.dataset.dragged) return;
    popButton(button.firstElementChild as HTMLElement);
    if (!charms[index].place) return;

    const { spot, point } = positions[index];
    if (spot !== undefined || point) {
      moveCharm(index, {});
    } else {
      const freeSpot = findFreeSpot(index, getPoint(index));
      if (freeSpot !== undefined) moveCharm(index, { spot: freeSpot });
    }
  }

  return (
    <section className="hero-screen relative isolate mx-auto flex flex-col justify-center overflow-x-clip py-6 text-center lg:text-start">
      {/* z-1: above the board, which covers the whole width on big screens */}
      <div className="relative z-1 px-4 lg:absolute lg:start-6 lg:top-1/2 lg:w-72 lg:-translate-y-1/2 lg:px-0 xl:start-10 xl:w-80">
        <h1 className="text-balance text-4xl font-bold leading-snug md:text-5xl md:leading-snug xl:text-6xl xl:leading-snug">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-muted lg:mx-0">
          {text}
        </p>
        <div className="mt-5">
          <ShopNowButton />
        </div>
      </div>

      <p className="mt-5 text-center text-sm leading-6 text-muted lg:absolute lg:end-10 lg:top-[14%] lg:mt-0 lg:w-48 lg:text-base lg:leading-7">
        اسحبي أي تشارم
        <br />
        وحطّيه على {picture.name}
      </p>

      {/* On small screens the board is wider than the page, so the item is big */}
      <div
        dir="ltr"
        className="charm-board relative mx-[-50%] aspect-[1200/580] w-[200%] sm:mx-[-25%] sm:w-[150%] lg:mx-auto lg:w-(--board) lg:max-w-full"
      >
        <Image
          src={`/charms/${picture.file}.webp`}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1024px) 600px, 90vw"
          draggable={false}
          className={`absolute h-auto drop-shadow-xl ${picture.className}`}
        />
        {charms.map((charm, index) => {
          const point = getPoint(index);
          const { spot, point: dropped } = positions[index];
          const isHome = spot === undefined && !dropped;

          return (
            <button
              key={charm.file}
              type="button"
              aria-label={
                isHome ? `حطّي ${charm.name} على ${picture.name}` : charm.name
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
                  // On phones, the loose charms wait in a row under the item
                  "--row": index - firstLoose - (looseCount - 1) / 2,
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
