import { motion } from "framer-motion";
import {
  CalendarDays,
  Gauge,
  Fuel,
  Settings2,
  ShieldCheck,
  Palette,
  CarFront,
  CheckCircle2,
  CircleAlert,
} from "lucide-react";

import type { UsedCar } from "../../../types/usedCar";

interface CarFeatureStoryProps {
  car: UsedCar;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};

export default function CarFeatureStory({ car }: CarFeatureStoryProps) {
  const specifications = [
    {
      label: "Manufacturing Year",
      value: car.manufacturingYear,
      icon: CalendarDays,
    },
    {
      label: "Registration Year",
      value: car.registrationYear,
      icon: CalendarDays,
    },
    {
      label: "Mileage",
      value: `${car.mileage.toLocaleString("en-US")} km`,
      icon: Gauge,
    },
    {
      label: "Engine Capacity",
      value: `${car.engineCC} cc`,
      icon: Settings2,
    },
    {
      label: "Fuel Type",
      value: car.fuel,
      icon: Fuel,
    },
    {
      label: "Transmission",
      value: car.transmission,
      icon: Settings2,
    },
    {
      label: "Body Type",
      value: car.bodyType,
      icon: CarFront,
    },
    {
      label: "Exterior Color",
      value: car.exteriorColor,
      icon: Palette,
    },
  ];

  const vehicleHistory = [
    {
      label: "Ownership",
      value: `${car.ownership} owner(s)`,
      icon: CarFront,
    },
    {
      label: "Accident History",
      value: car.accidentHistory ? "Reported" : "Not reported",
      icon: car.accidentHistory ? CircleAlert : ShieldCheck,
      warning: car.accidentHistory,
    },
    {
      label: "Registration",
      value: car.registrationStatus,
      icon: CheckCircle2,
    },
    {
      label: "Vehicle Condition",
      value: car.condition,
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="space-y-10">
      {/* Story heading */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl space-y-3"
      >
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          Discover the Details
        </span>

        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          More Than Just a Car.
          <span className="block text-primary">Know Every Detail.</span>
        </h2>

        <p className="text-sm leading-7 text-muted-foreground">
          Get a closer look at the specifications, performance, condition and
          features of this vehicle before making your decision.
        </p>
      </motion.div>

      {/* Specification cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {specifications.map((spec) => {
          const Icon = spec.icon;

          return (
            <motion.div
              key={spec.label}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className="rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary/40 sm:p-5"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon size={19} />
              </span>

              <p className="mb-1 text-xs text-muted-foreground">{spec.label}</p>

              <p className="break-words text-sm font-bold sm:text-base">
                {spec.value}
              </p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Feature showcase */}
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-border bg-surface p-5 sm:p-7"
        >
          <div className="mb-6">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CarFront size={22} />
            </span>

            <h3 className="text-xl font-bold">Vehicle Features</h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Available features listed for this vehicle.
            </p>
          </div>

          {car.features.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid gap-3 sm:grid-cols-2"
            >
              {car.features.map((feature) => (
                <motion.div
                  key={feature}
                  variants={itemVariants}
                  className="flex items-start gap-2 text-sm"
                >
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <span>{feature}</span>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No additional features have been provided.
            </p>
          )}
        </motion.div>

        {/* Vehicle history */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-border bg-surface p-5 sm:p-7"
        >
          <div className="mb-6">
            <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck size={22} />
            </span>

            <h3 className="text-xl font-bold">Vehicle History</h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Review the available history and condition information.
            </p>
          </div>

          <div className="space-y-4">
            {vehicleHistory.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-secondary">
                      <Icon size={17} />
                    </span>

                    <span className="text-sm text-muted-foreground">
                      {item.label}
                    </span>
                  </div>

                  <span
                    className={`text-right text-sm font-semibold ${
                      item.warning ? "text-red-500" : ""
                    }`}
                  >
                    {item.value}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-xs leading-5 text-muted-foreground">
            Listing information is seller-provided demo data and should not be
            treated as an independent vehicle inspection or verification.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
