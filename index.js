const express = require('express')
const Stripe = require('stripe')
const bodyParser = require('body-parser')
const cors = require('cors')
require('dotenv').config()

const app = express()
const stripe = Stripe(process.env.STRIPE_SECRET_KEY)
const PORT = process.env.PORT || 4242

app.use(cors())
app.use(express.json())

const PRODUCTS = [
  { id: 'prod_1', title: 'Smart TV 50"', description: 'TV LED 50 polegadas', price: 1500.00, image: 'https://via.placeholder.com/400x300' },
  { id: 'prod_2', title: 'Soundbar Bluetooth', description: 'Soundbar compacta', price: 350.00, image: 'https://via.placeholder.com/400x300' },
  { id: 'prod_3', title: 'Acessórios Home', description: 'Kit de cabos e suportes', price: 79.90, image: 'https://via.placeholder.com/400x300' },
]

app.get('/api/products', (req, res) => res.json(PRODUCTS))

app.post('/api/create-checkout-session', async (req, res) => {
  const { cart } = req.body
  const line_items = cart.map(item => ({
    price_data: {
      currency: 'brl',
      product_data: { name: item.product.title, images: [item.product.image] },
      unit_amount: Math.round(item.product.price * 100),
    },
    quantity: item.qty,
  }))

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items,
    mode: 'payment',
    success_url: 'http://localhost:3000/success',
    cancel_url: 'http://localhost:3000/cancel',
  })

  res.json({ url: session.url })
})

app.listen(PORT, () => console.log(`Server running on port ${PORT}`))