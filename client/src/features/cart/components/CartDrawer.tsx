import { Fragment, useState } from 'react';
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '../store/cartStore';
import { QuantityStepper } from './QuantityStepper';
import { CheckoutOverlay } from './CheckoutOverlay';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, removeItem, updateQuantity, updateNote } = useCartStore();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleCheckoutClick = () => {
    setIsCheckoutOpen(true);
  };

  const handleCheckoutClose = () => {
    setIsCheckoutOpen(false);
  };

  const handleCheckoutSuccess = () => {
    setIsCheckoutOpen(false);
    onClose();
  };

  return (
    <>
    <Transition show={isOpen} as={Fragment}>
      <Dialog onClose={onClose} className="relative z-50">
        {/* Backdrop */}
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
        </TransitionChild>

        {/* Drawer container */}
        <div className="fixed inset-0 flex justify-end">
          <TransitionChild
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <DialogPanel className="w-full max-w-md bg-white shadow-xl flex flex-col h-full md:rounded-l-3xl">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Your Cart
                </DialogTitle>
                <button
                  onClick={onClose}
                  aria-label="Close cart"
                  className="p-2 -mr-2 text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Cart content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <p>Your cart is empty</p>
                    <p className="text-sm mt-1">Add some delicious dishes!</p>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {items.map((item) => {
                      const itemSubtotal = parseFloat(item.dish.price) * item.quantity;
                      return (
                        <li
                          key={item.dishId}
                          className="flex gap-4 py-4 border-b border-gray-100 last:border-0"
                        >
                          {/* Item image */}
                          <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                            <img
                              src={item.dish.image}
                              alt={item.dish.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Item details */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-gray-900 truncate">
                              {item.dish.name}
                            </h3>
                            <p className="text-sm text-gray-500">${item.dish.price}</p>

                            {/* Quantity stepper and remove */}
                            <div className="flex items-center justify-between mt-2">
                              <QuantityStepper
                                quantity={item.quantity}
                                onIncrement={() => updateQuantity(item.dishId, item.quantity + 1)}
                                onDecrement={() => {
                                  if (item.quantity > 1) {
                                    updateQuantity(item.dishId, item.quantity - 1);
                                  }
                                }}
                              />
                              <button
                                onClick={() => removeItem(item.dishId)}
                                className="text-sm text-red-500 hover:text-red-700 transition-colors"
                              >
                                Remove
                              </button>
                            </div>

                            {/* Note input */}
                            <input
                              type="text"
                              placeholder="Add special instructions..."
                              defaultValue={item.note || ''}
                              onBlur={(e) => updateNote(item.dishId, e.target.value)}
                              className="mt-2 w-full text-sm rounded-xl border border-gray-200 px-3 py-2 focus:outline-none focus:border-[#FFB800] transition-colors"
                            />
                          </div>

                          {/* Item subtotal */}
                          <div className="text-right flex-shrink-0">
                            <p className="font-medium text-gray-900">
                              ${itemSubtotal.toFixed(2)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer with subtotal and checkout */}
              {items.length > 0 && (
                <div className="border-t border-gray-200 px-6 py-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-base font-medium text-gray-900">Subtotal</span>
                    <span className="text-lg font-semibold text-gray-900">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={handleCheckoutClick}
                    className="block w-full py-3 px-4 rounded-xl text-center font-semibold text-black transition-colors"
                    style={{ backgroundColor: '#FFB800' }}
                  >
                    Checkout
                  </button>
                </div>
              )}
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>

    <CheckoutOverlay
      isOpen={isCheckoutOpen}
      onClose={handleCheckoutClose}
      onSuccess={handleCheckoutSuccess}
    />
  </>
  );
}
