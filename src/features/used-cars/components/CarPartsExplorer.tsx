import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CarFront, Settings2, ShieldCheck, Armchair, Info } from "lucide-react";

import type { UsedCar } from "../../../types/usedCar";

interface CarPartsExplorerProps {
  car: UsedCar;
}

const parts = [
  {
    id: "exterior",
    label: "Exterior",
    icon: CarFront,
    position: { top: "48%", left: "50%" },
    description: "Explore the exterior design and body details.",
  },
  {
    id: "engine",
    label: "Engine",
    icon: Settings2,
    position: { top: "32%", left: "25%" },
    description: "Discover the engine capacity and performance.",
  },
  {
    id: "interior",
    label: "Interior",
    icon: Armchair,
    position: { top: "43%", left: "65%" },
    description: "Explore the cabin and interior configuration.",
  },
  {
    id: "safety",
    label: "Safety",
    icon: ShieldCheck,
    position: { top: "67%", left: "76%" },
    description: "Check the vehicle's safety-related information.",
  },
];

function getPartDetails(car: UsedCar, partId: string) {
  switch (partId) {
    case "engine":
      return {
        title: "Engine & Performance",
        description: `This ${car.title} comes with a ${car.engineCC}cc engine and ${car.fuel} fuel system.`,
        specs: [
          ["Engine Capacity", `${car.engineCC} cc`],
          ["Fuel Type", car.fuel],
          ["Transmission", car.transmission],
        ],
      };

    case "interior":
      return {
        title: "Interior & Comfort",
        description: `Explore the interior configuration and cabin details of the ${car.title}.`,
        specs: [
          ["Interior Color", car.interiorColor],
          ["Transmission", car.transmission],
          ["Body Type", car.bodyType],
        ],
      };

    case "safety":
      return {
        title: "Safety & Vehicle History",
        description:
          "Review the available vehicle history information before making a purchase decision.",
        specs: [
          ["Ownership", `${car.ownership} owner(s)`],
          [
            "Accident History",
            car.accidentHistory ? "Reported" : "Not reported",
          ],
          ["Registration", car.registrationStatus],
        ],
      };

    default:
      return {
        title: "Exterior Design",
        description: `Take a closer look at the exterior of the ${car.title}.`,
        specs: [
          ["Exterior Color", car.exteriorColor],
          ["Body Type", car.bodyType],
          ["Manufacturing Year", String(car.manufacturingYear)],
        ],
      };
  }
}

export default function CarPartsExplorer({ car }: CarPartsExplorerProps) {
  const [activePart, setActivePart] = useState("exterior");

  const selectedPart = parts.find((part) => part.id === activePart)!;
  const details = getPartDetails(car, activePart);
  const ActiveIcon = selectedPart.icon;

  const image = car.images[0] || "/placeholder-car.jpg";

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Interactive Experience
        </span>

        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Explore Every Part
        </h2>

        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
          Explore the vehicle's key areas and discover its specifications
          through our interactive car explorer.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr]">
        {/* Interactive Image */}
        <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-border bg-surface-secondary sm:min-h-[420px]">
          <motion.img
            key={image}
            src={image}
            alt={car.title}
            initial={{ scale: 1.06, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/20" />

          <div className="absolute left-5 top-5">
            <span className="rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              Interactive Parts Explorer
            </span>
          </div>

          {/* Interactive hotspots */}
          {parts.map((part, index) => {
            const Icon = part.icon;
            const isActive = activePart === part.id;

            return (
              <motion.button
                key={part.id}
                type="button"
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.92 }}
                transition={{ delay: index * 0.12 }}
                onClick={() => setActivePart(part.id)}
                style={{
                  top: part.position.top,
                  left: part.position.left,
                }}
                aria-label={`Explore ${part.label}`}
                aria-pressed={isActive}
                className={`absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-xl backdrop-blur-md transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-white/80 bg-black/50 text-white hover:bg-primary hover:text-primary-foreground"
                }`}
              >
                <Icon size={18} />

                {isActive && (
                  <motion.span
                    layoutId="active-hotspot"
                    className="absolute inset-[-6px] rounded-full border border-primary"
                    transition={{ duration: 0.25 }}
                  />
                )}
              </motion.button>
            );
          })}

          <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 text-white">
            <div>
              <p className="text-xs text-white/70">Currently exploring</p>
              <p className="text-lg font-semibold">{selectedPart.label}</p>
            </div>

            <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs backdrop-blur-md">
              {parts.findIndex((part) => part.id === activePart) + 1} /{" "}
              {parts.length}
            </span>
          </div>
        </div>

        {/* Parts selector and information */}
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3">
            {parts.map((part) => {
              const Icon = part.icon;
              const isActive = activePart === part.id;

              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => setActivePart(part.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-primary bg-primary/10"
                      : "border-border bg-surface hover:border-primary/50"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-secondary text-foreground"
                    }`}
                  >
                    <Icon size={19} />
                  </span>

                  <span className="text-sm font-semibold">{part.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePart}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex-1 rounded-3xl border border-border bg-surface p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <ActiveIcon size={21} />
                </span>

                <div>
                  <p className="text-xs text-muted-foreground">
                    Vehicle Details
                  </p>
                  <h3 className="font-bold">{details.title}</h3>
                </div>
              </div>

              <p className="mb-5 text-sm leading-7 text-muted-foreground">
                {details.description}
              </p>

              <div className="space-y-3">
                {details.specs.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0"
                  >
                    <span className="text-sm text-muted-foreground">
                      {label}
                    </span>

                    <span className="text-right text-sm font-semibold">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl bg-surface-secondary p-3">
                <Info size={16} className="mt-0.5 shrink-0 text-primary" />
                <p className="text-xs leading-5 text-muted-foreground">
                  Information is based on the available demo listing data.
                  Verify specifications with the seller before purchasing.
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
