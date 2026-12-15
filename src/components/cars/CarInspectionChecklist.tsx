import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Gauge,
  RotateCcw,
  ShieldCheck,
  Wrench,
  Zap,
} from "lucide-react";

type CarType = "new" | "used";

interface InspectionItem {
  id: string;
  label: string;
}

interface InspectionSection {
  id: string;
  title: string;
  description: string;
  icon: typeof CarFront;
  items: InspectionItem[];
}

interface CarInspectionChecklistProps {
  carType?: CarType;
}

const commonSections: InspectionSection[] = [
  {
    id: "exterior",
    title: "Exterior Inspection",
    description: "গাড়ির বাইরের অবস্থা পরীক্ষা করুন।",
    icon: CarFront,
    items: [
      {
        id: "body-condition",
        label: "Body panels এবং overall condition পরীক্ষা",
      },
      {
        id: "paint-condition",
        label: "Paint condition ও color mismatch পরীক্ষা",
      },
      { id: "scratches-dents", label: "Scratches, dents ও rust পরীক্ষা" },
      { id: "glass-mirrors", label: "Windows, windshield ও mirrors পরীক্ষা" },
      { id: "lights", label: "Headlights, tail lights ও indicators পরীক্ষা" },
      { id: "doors", label: "Doors, locks ও boot operation পরীক্ষা" },
    ],
  },
  {
    id: "interior",
    title: "Interior Inspection",
    description: "গাড়ির ভেতরের condition ও comfort পরীক্ষা করুন।",
    icon: CarFront,
    items: [
      { id: "seats", label: "Seats ও seat adjustment পরীক্ষা" },
      { id: "dashboard", label: "Dashboard ও warning lights পরীক্ষা" },
      { id: "ac", label: "Air conditioning ও heating পরীক্ষা" },
      { id: "infotainment", label: "Audio system ও infotainment পরীক্ষা" },
      {
        id: "windows-control",
        label: "Power windows ও central locking পরীক্ষা",
      },
      { id: "seatbelts", label: "Seatbelts ও safety features পরীক্ষা" },
    ],
  },
  {
    id: "engine",
    title: "Engine & Mechanical",
    description: "Engine এবং অন্যান্য mechanical components পরীক্ষা করুন।",
    icon: Wrench,
    items: [
      { id: "engine-start", label: "Engine start ও idle condition পরীক্ষা" },
      {
        id: "engine-noise",
        label: "Unusual engine noise বা vibration পরীক্ষা",
      },
      { id: "oil-leak", label: "Engine oil leakage পরীক্ষা" },
      { id: "coolant", label: "Coolant level ও leakage পরীক্ষা" },
      { id: "exhaust", label: "Exhaust smoke ও unusual smell পরীক্ষা" },
      { id: "battery", label: "Battery condition পরীক্ষা" },
    ],
  },
  {
    id: "transmission",
    title: "Transmission & Brakes",
    description: "Driving control ও braking system পরীক্ষা করুন।",
    icon: Gauge,
    items: [
      { id: "gear-shift", label: "Gear shifting smooth কিনা পরীক্ষা" },
      { id: "clutch", label: "Clutch operation পরীক্ষা (যদি প্রযোজ্য হয়)" },
      { id: "brake-pedal", label: "Brake pedal ও braking response পরীক্ষা" },
      { id: "handbrake", label: "Parking brake পরীক্ষা" },
      { id: "steering", label: "Steering response পরীক্ষা" },
    ],
  },
  {
    id: "tyres",
    title: "Tyres & Suspension",
    description: "Tyres এবং suspension system পরীক্ষা করুন।",
    icon: CarFront,
    items: [
      {
        id: "tyre-condition",
        label: "All tyres condition ও tread depth পরীক্ষা",
      },
      { id: "spare-tyre", label: "Spare tyre ও toolkit পরীক্ষা" },
      { id: "wheel-alignment", label: "Wheel alignment পরীক্ষা" },
      { id: "suspension", label: "Suspension noise ও performance পরীক্ষা" },
    ],
  },
  {
    id: "electrical",
    title: "Electrical Systems",
    description: "গাড়ির electrical components পরীক্ষা করুন।",
    icon: Zap,
    items: [
      { id: "ac-electrical", label: "AC ও electrical controls পরীক্ষা" },
      { id: "horn", label: "Horn পরীক্ষা" },
      { id: "wipers", label: "Wipers ও washer system পরীক্ষা" },
      { id: "sensors", label: "Parking sensors ও camera পরীক্ষা (যদি থাকে)" },
      {
        id: "dashboard-warning",
        label: "Dashboard warning indicators পরীক্ষা",
      },
    ],
  },
  {
    id: "test-drive",
    title: "Test Drive",
    description: "নিরাপদ পরিবেশে গাড়ি চালিয়ে পরীক্ষা করুন।",
    icon: Gauge,
    items: [
      { id: "acceleration", label: "Acceleration ও engine response পরীক্ষা" },
      { id: "braking-test", label: "Braking performance পরীক্ষা" },
      { id: "steering-test", label: "Steering ও handling পরীক্ষা" },
      { id: "suspension-test", label: "Driving অবস্থায় suspension পরীক্ষা" },
      { id: "noise-test", label: "Unusual noise ও vibration লক্ষ্য করুন" },
    ],
  },
];

const usedCarDocuments: InspectionItem[] = [
  {
    id: "registration",
    label: "Original Registration Certificate (Blue Book)",
  },
  { id: "tax-token", label: "Valid Tax Token পরীক্ষা" },
  {
    id: "fitness",
    label: "Valid Fitness Certificate পরীক্ষা (যদি প্রযোজ্য হয়)",
  },
  { id: "insurance", label: "Insurance documents পরীক্ষা" },
  { id: "ownership", label: "Seller-এর ownership ও identity যাচাই" },
  {
    id: "chassis",
    label: "Chassis ও engine number documents-এর সঙ্গে মিলিয়ে দেখা",
  },
  {
    id: "loan-clearance",
    label: "Loan বা ownership transfer restriction যাচাই",
  },
];

const newCarDocuments: InspectionItem[] = [
  { id: "invoice", label: "Official purchase invoice সংগ্রহ" },
  { id: "warranty", label: "Manufacturer warranty documents যাচাই" },
  { id: "delivery", label: "Official delivery documents যাচাই" },
  {
    id: "registration-new",
    label: "Registration paperwork ও প্রয়োজনীয় documents যাচাই",
  },
  { id: "accessories", label: "Included accessories ও toolkit যাচাই" },
  {
    id: "chassis-new",
    label: "Chassis ও engine number documents-এর সঙ্গে মিলিয়ে দেখা",
  },
];

function CarInspectionChecklist({
  carType = "used",
}: CarInspectionChecklistProps) {
  const sections = useMemo<InspectionSection[]>(
    () => [
      ...commonSections,
      {
        id: "documents",
        title: "Document Verification",
        description: "গাড়ির documents এবং ownership-related তথ্য যাচাই করুন।",
        icon: FileCheck2,
        items: carType === "new" ? newCarDocuments : usedCarDocuments,
      },
    ],
    [carType],
  );

  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  const totalItems = useMemo(
    () => sections.reduce((total, section) => total + section.items.length, 0),
    [sections],
  );

  const completedCount = checkedItems.length;

  const progress = totalItems
    ? Math.round((completedCount / totalItems) * 100)
    : 0;

  const toggleItem = (itemId: string) => {
    setCheckedItems((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    );
  };

  const resetChecklist = () => {
    setCheckedItems([]);
  };

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B7F36B]/20 text-gray-900">
            <ClipboardCheck size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900 sm:text-xl">
              Car Inspection Checklist
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              গাড়ি কেনার আগে গুরুত্বপূর্ণ বিষয়গুলো যাচাই করুন।
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetChecklist}
          disabled={completedCount === 0}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Reset Checklist
        </button>
      </div>

      {/* Progress */}
      <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-gray-800">
              Inspection Progress
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {completedCount} of {totalItems} items completed
            </p>
          </div>

          <span className="text-lg font-bold text-gray-900">{progress}%</span>
        </div>

        <div
          className="h-2.5 overflow-hidden rounded-full bg-gray-200"
          role="progressbar"
          aria-label="Inspection progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-[#B7F36B] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {progress === 100 && (
          <div className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700">
            <CheckCircle2 size={17} />
            All checklist items completed!
          </div>
        )}
      </div>

      {/* Checklist Sections */}
      <div className="space-y-4">
        {sections.map((section) => {
          const Icon = section.icon;
          const sectionCompleted = section.items.filter((item) =>
            checkedItems.includes(item.id),
          ).length;

          const sectionComplete = sectionCompleted === section.items.length;

          return (
            <div
              key={section.id}
              className="overflow-hidden rounded-xl border border-gray-200"
            >
              <div className="flex items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/70 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-gray-700 shadow-sm">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-gray-900">
                      {section.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {section.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs font-medium text-gray-500">
                    {sectionCompleted}/{section.items.length}
                  </span>

                  {sectionComplete && (
                    <BadgeCheck size={18} className="text-green-600" />
                  )}
                </div>
              </div>

              <div className="divide-y divide-gray-100 px-4">
                {section.items.map((item) => {
                  const checked = checkedItems.includes(item.id);

                  return (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-start gap-3 py-3.5"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(item.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#8BC34A]"
                      />

                      <span
                        className={`text-sm leading-5 ${
                          checked
                            ? "text-gray-400 line-through"
                            : "text-gray-700"
                        }`}
                      >
                        {item.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
        <ShieldCheck size={19} className="mt-0.5 shrink-0 text-amber-700" />

        <div>
          <p className="text-sm font-semibold text-gray-800">
            Important Inspection Notice
          </p>
          <p className="mt-1 text-xs leading-5 text-gray-600">
            এই checklist একটি সাধারণ self-inspection guide। Checkbox complete
            করলেই গাড়ি officially inspected বা verified হয়ে যায় না। গুরুত্বপূর্ণ
            সিদ্ধান্তের আগে qualified mechanic এবং সংশ্লিষ্ট কর্তৃপক্ষের মাধ্যমে
            documents যাচাই করুন।
          </p>
        </div>
      </div>

      {progress === 100 && (
        <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm font-medium text-green-700">
          <CheckCircle2 size={18} />
          Checklist completed. প্রয়োজনীয় inspection সম্পন্ন হয়েছে।
        </div>
      )}
    </section>
  );
}

export default CarInspectionChecklist;
