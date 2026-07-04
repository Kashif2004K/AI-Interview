import React from "react";
import { motion, useViewportScroll, useTransform } from "framer-motion";

const ParallaxHero = ({ image = "/hero.jpg", strength = 50 }) => {
  const { scrollY } = useViewportScroll();
  const y = useTransform(scrollY, [0, 1000], [0, -strength]);

  return (
    <motion.div
      aria-hidden
      className="fixed inset-0 -z-10 pointer-events-none bg-cover bg-center"
      style={{ backgroundImage: `url(${image})`, y }}
    />
  );
};

export default ParallaxHero;
