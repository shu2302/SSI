import { motion } from "framer-motion";

interface HeroProps {
  onOrderClick: () => void;
}

export function Hero({ onOrderClick }: HeroProps) {
  return (
    <section className="text-center py-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Floating Hero Image */}
        <div className="relative mb-8">
          <motion.img
            src="https://hips.hearstapps.com/hmg-prod/images/classic-cheese-pizza-recipe-2-64429a0cb408b.jpg?crop=0.6666666666666667xw:1xh;center,top&resize=1200:*"
            alt="Hero dish"
            className="w-64 h-64 mx-auto object-cover rounded-full shadow-2xl"
            animate={{
              y: [0, -20, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          Delicious Asian Food Delivered to You
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Experience authentic flavors from the best Asian cuisines, delivered
          fresh to your door
        </p>

        {/* Order Now CTA */}
        <button
          onClick={onOrderClick}
          className="inline-block px-8 py-4 rounded-3xl text-white font-semibold text-lg transition-all hover:opacity-90 shadow-lg bg-primary hover:scale-105"
        >
          Order Now
        </button>
      </div>
    </section>
  );
}
