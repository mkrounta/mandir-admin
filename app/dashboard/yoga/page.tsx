"use client";

import Link from "next/link";

const modules = [
  {
    title: "Home",
    description: "Manage Yoga home settings, banners and sections.",
    href: "/dashboard/yoga/home",
    icon: "🏠",
  },
  {
    title: "Teachers",
    description: "Manage yoga teachers and their profiles.",
    href: "/dashboard/yoga/teachers",
    icon: "🧘",
  },
  {
    title: "Classes",
    description: "Manage yoga classes and schedules.",
    href: "/dashboard/yoga/classes",
    icon: "📚",
  },
  {
    title: "Retreats",
    description: "Manage yoga retreats and related information.",
    href: "/dashboard/yoga/retreats",
    icon: "🌿",
  },
  {
    title: "Workshops",
    description: "Manage yoga workshops and sessions.",
    href: "/dashboard/yoga/workshops",
    icon: "🗓️",
  },
  {
    title: "Programs",
    description: "Manage structured yoga programs.",
    href: "/dashboard/yoga/programs",
    icon: "🎯",
  },
];

export default function YogaDashboardPage() {
  return (
    <div className="space-y-6">

      {/* Header */}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Yoga
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage Yoga content, teachers, classes, retreats,
          workshops and programs.
        </p>
      </div>

      {/* Module Cards */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {modules.map((module) => (
          <Link
            key={module.href}
            href={module.href}
            className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-2xl">
                {module.icon}
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold text-gray-900 group-hover:text-gray-700">
                  {module.title}
                </h2>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {module.description}
                </p>
              </div>

            </div>

            <div className="mt-5 text-sm font-medium text-gray-700">
              Manage →
            </div>
          </Link>
        ))}

      </div>

    </div>
  );
}