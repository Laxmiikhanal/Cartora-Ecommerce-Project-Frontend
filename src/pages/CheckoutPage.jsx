"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ShoppingBag, MapPin, Loader2, ArrowRight, Banknote } from "lucide-react"
import api from "../lib/api"
import { useCartStore } from "../store/cartStore"
import toast from "react-hot-toast"

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { cart, fetchCart } = useCartStore()
  const [shippingInfo, setShippingInfo] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState("eSewa")
  const [processingEsewa, setProcessingEsewa] = useState(false)

  useEffect(() => {
    const init = async () => {
      await fetchCart()
      setLoading(false)
    }
    init()
  }, [])

  const handleCreateOrder = async (e) => {
    e.preventDefault()

    if (!cart || cart.items.length === 0) {
      toast.error("Your cart is empty")
      navigate("/cart")
      return
    }

    try {
      setSubmitting(true)

      // Create order
      const orderData = await api.post("/orders", {
        shippingAddress: shippingInfo,
        paymentMethod: paymentMethod,
      })

      const newOrder = orderData.data.data

      if (paymentMethod === "eSewa") {
        setProcessingEsewa(true)
        try {
          // 1. Get Signature from backend
          const signatureRes = await api.post("/payment/esewa/signature", {
            orderId: newOrder._id,
          })

          const { signature, totalAmount, transactionUuid, productCode, url } = signatureRes.data

          // 2. Create Hidden Form
          const form = document.createElement("form")
          form.setAttribute("method", "POST")
          form.setAttribute("action", url)

          const params = {
            amount: totalAmount,
            tax_amount: "0",
            total_amount: totalAmount,
            transaction_uuid: transactionUuid,
            product_code: productCode,
            product_service_charge: "0",
            product_delivery_charge: "0",
            success_url: `${window.location.origin}/orders/${newOrder._id}`,
            failure_url: `${window.location.origin}/orders/${newOrder._id}?error=payment_failed`,
            signed_field_names: "total_amount,transaction_uuid,product_code",
            signature: signature,
          }

          for (const key in params) {
            const hiddenField = document.createElement("input")
            hiddenField.setAttribute("type", "hidden")
            hiddenField.setAttribute("name", key)
            hiddenField.setAttribute("value", params[key])
            form.appendChild(hiddenField)
          }

          document.body.appendChild(form)
          form.submit()

          // Cleanup handled by page navigation/reload
        } catch (err) {
          console.error("eSewa Error", err)
          toast.error(err.response?.data?.message || "Failed to initiate eSewa payment")
          setProcessingEsewa(false)
        }
      } else if (paymentMethod === "COD") {
        // Cash on Delivery: no online payment step needed
        toast.success("Order placed! You'll pay on delivery.")
        navigate(`/orders/${newOrder._id}`)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Failed to create order")
      setProcessingEsewa(false)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Col: Shipping & Payment */}
        <div className="space-y-8">
          {/* Section 1: Shipping */}
          <div className={`glass-card pt-6 pb-6 ${processingEsewa ? 'opacity-60 pointer-events-none grayscale' : ''}`}>
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary-500" />
              Shipping Information
            </h2>
            <form id="shipping-form" onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-700">Street Address</label>
                <input
                  type="text"
                  required
                  className="input w-full"
                  value={shippingInfo.street}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, street: e.target.value })}
                  placeholder="123 Main St"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-zinc-700">City</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={shippingInfo.city}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-zinc-700">State</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={shippingInfo.state}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                    placeholder="NY"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-zinc-700">ZIP Code</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={shippingInfo.zipCode}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, zipCode: e.target.value })}
                    placeholder="10001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-zinc-700">Country</label>
                  <input
                    type="text"
                    required
                    className="input w-full"
                    value={shippingInfo.country}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, country: e.target.value })}
                    placeholder="USA"
                  />
                </div>
              </div>

              {/* Payment Method Selection */}
              <div className="pt-4 border-t border-zinc-100">
                <h3 className="font-semibold text-gray-900 mb-3">Select Payment Method</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("eSewa")}
                    className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all ${paymentMethod === "eSewa"
                      ? "border-green-500 bg-green-50 ring-1 ring-green-500 text-green-700"
                      : "border-zinc-200 hover:border-zinc-300 text-zinc-600"
                      }`}
                  >
                    <div className="h-8 mb-3 flex items-center justify-center bg-green-500 rounded px-2">
                      <span className="text-white font-bold text-lg">eSewa</span>
                    </div>
                    <span className="font-bold">eSewa Mobile Wallet</span>
                    <span className="text-xs text-slate-500 mt-1 text-center">Fast & Secure</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("COD")}
                    className={`flex flex-col items-center justify-center p-4 border rounded-xl transition-all ${paymentMethod === "COD"
                      ? "border-primary-500 bg-primary-50 ring-1 ring-primary-500 text-primary-700"
                      : "border-zinc-200 hover:border-zinc-300 text-zinc-600"
                      }`}
                  >
                    <Banknote className="w-8 h-8 mb-3" />
                    <span className="font-bold">Cash on Delivery</span>
                    <span className="text-xs text-slate-500 mt-1">Pay when it arrives</span>
                  </button>
                </div>
              </div>

              {!processingEsewa && (
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full mt-4 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Placing Order...
                    </>
                  ) : (
                    <>
                      {paymentMethod === "eSewa" ? "Pay with eSewa" : "Place Order"} <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}

              {processingEsewa && (
                <div className="w-full mt-6 flex items-center justify-center gap-2 text-green-600 font-medium">
                  <Loader2 className="w-5 h-5 animate-spin" /> Redirecting to eSewa...
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right Col: Order Summary */}
        <div>
          <div className="glass-card sticky top-24">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-primary-500" />
              Order Summary
            </h2>

            {cart && (
              <>
                <div className="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                  {cart.items.filter(item => item.product).map((item) => (
                    <div key={item.product._id} className="flex gap-4">
                      <div className="w-16 h-16 bg-zinc-100 rounded-md overflow-hidden flex-shrink-0">
                        {item.product.images?.[0] ? (
                          <img src={item.product.images[0].url || "/placeholder.svg"} alt={item.product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-300"><ShoppingBag className="w-6 h-6" /></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.product.name}</p>
                        <p className="text-xs text-slate-500 mt-1">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-900">Rs. {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-100 pt-4 space-y-2">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span>Rs. {cart.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Shipping</span>
                    <span>{cart.totalAmount > 100 ? "FREE" : "Rs. 10.00"}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Tax (10%)</span>
                    <span>Rs. {(cart.totalAmount * 0.1).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-zinc-200 pt-3 flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span className="text-primary-600">
                      Rs. {(cart.totalAmount + (cart.totalAmount > 100 ? 0 : 10) + cart.totalAmount * 0.1).toFixed(2)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
