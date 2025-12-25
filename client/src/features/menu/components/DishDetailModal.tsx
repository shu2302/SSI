import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon } from '@heroicons/react/24/outline';
import type { Dish } from '../types';

interface DishDetailModalProps {
  dish: Dish | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DishDetailModal({ dish, isOpen, onClose }: DishDetailModalProps) {
  if (!dish) return null;

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(parseFloat(dish.price));

  return (
    <AnimatePresence>
      {isOpen && (
        <Transition appear show={isOpen} as={Fragment}>
          <Dialog as="div" className="relative z-50" onClose={onClose}>
            {/* Backdrop */}
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
            </Transition.Child>

            {/* Modal Container */}
            <div className="fixed inset-0 overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <Transition.Child
                  as={Fragment}
                  enter="ease-out duration-300"
                  enterFrom="opacity-0 scale-95"
                  enterTo="opacity-100 scale-100"
                  leave="ease-in duration-200"
                  leaveFrom="opacity-100 scale-100"
                  leaveTo="opacity-0 scale-95"
                >
                  <Dialog.Panel
                    as={motion.div}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all"
                  >
                    {/* Close Button */}
                    <button
                      onClick={onClose}
                      className="absolute top-4 right-4 z-10 rounded-full bg-white/80 p-2 hover:bg-white transition-colors"
                      aria-label="Close"
                    >
                      <XMarkIcon className="h-5 w-5 text-gray-600" />
                    </button>

                    {/* Image */}
                    <div className="aspect-video w-full overflow-hidden">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/placeholder-dish.jpg';
                        }}
                      />
                    </div>

                    {/* Content */}
                    <div className="p-6">
                      <Dialog.Title
                        as="h3"
                        className="text-2xl font-bold text-gray-900 mb-2"
                      >
                        {dish.name}
                      </Dialog.Title>

                      <p className="text-2xl font-bold mb-4" style={{ color: '#FFB800' }}>
                        {formattedPrice}
                      </p>

                      <p className="text-gray-600 mb-6 leading-relaxed">
                        {dish.description}
                      </p>

                      {/* Add to Cart Button */}
                      <button
                        className="w-full py-3 px-6 rounded-full text-white font-semibold transition-all hover:opacity-90 bg-primary"
                        onClick={() => {
                          // TODO: Implement add to cart functionality
                          onClose();
                        }}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition>
      )}
    </AnimatePresence>
  );
}
