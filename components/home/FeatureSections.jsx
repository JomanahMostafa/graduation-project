"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

/**
 * Alternating image + copy blocks for deep-dive modules
 */
export default function FeatureSections({ sections }) {
  return (
    <section id="solutions" className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:space-y-28 lg:px-8">
        {sections.map((block, index) => (
          <motion.div
            key={block.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
            className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
          >
            <motion.div
              className={`relative overflow-hidden rounded-[2rem] shadow-card ring-1 ring-gray-100/80 ${
                block.isReversed ? "lg:order-2" : ""
              }`}
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
            >
              <Image
                src={block.imagePath}
                alt={block.title}
                width={1200}
                height={800}
                className="h-auto w-full object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority={index === 0}
              />
            </motion.div>

            <div className={block.isReversed ? "lg:order-1" : ""}>
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                {block.category}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                {block.title}
              </h2>
              <p className="mt-2 text-lg font-medium text-gray-800">{block.subtitle}</p>
              <p className="mt-4 text-base leading-relaxed text-gray-600">{block.description}</p>
              <motion.div className="mt-6" whileHover={{ x: 4 }}>
                <Link
                  href="#cta"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-dark"
                >
                  Learn more
                  <span aria-hidden>→</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
