import { db } from '../storage/db.js';
// GET /api/orders (Admin)
export const getOrders = async (req, res) => {
    try {
        let orders = await db.orders.getAll();
        const { status, search } = req.query;
        if (status && status !== 'all') {
            orders = orders.filter((o) => o.status === status);
        }
        if (search && typeof search === 'string') {
            const q = search.toLowerCase().trim();
            orders = orders.filter((o) => o.orderId.toLowerCase().includes(q) ||
                o.customerName.toLowerCase().includes(q) ||
                o.phone.includes(q) ||
                o.address.toLowerCase().includes(q));
        }
        res.json({ success: true, count: orders.length, data: orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch orders', error });
    }
};
// GET /api/orders/:orderId
export const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await db.orders.getById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        res.json({ success: true, data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch order', error });
    }
};
// POST /api/orders (Customer checkout)
export const createOrder = async (req, res) => {
    try {
        const { customerName, phone, email, address, city, deliveryMethod, paymentMethod, items, couponCode, notes, } = req.body;
        if (!customerName || !phone || !address || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Customer name, phone, address and at least one item are required',
            });
        }
        const allProducts = await db.products.getAll();
        const storeSettings = await db.settings.get();
        let subtotal = 0;
        const orderItems = [];
        for (const item of items) {
            const lookupId = item.productId || item.product?.id || item.product?.slug;
            const product = allProducts.find((p) => p.id === lookupId || p.slug === lookupId);
            if (!product) {
                return res.status(404).json({
                    success: false,
                    message: `Product not found: ${lookupId}`,
                });
            }
            const qty = Math.max(1, Number(item.quantity) || 1);
            if (!product.inStock || product.stockCount < qty) {
                return res.status(400).json({
                    success: false,
                    message: `দুঃখিত, "${product.nameBn}" পর্যাপ্ত স্টকে নেই (উপলব্ধ: ${product.stockCount}টি)`,
                });
            }
            subtotal += product.price * qty;
            orderItems.push({
                product,
                quantity: qty,
            });
        }
        const isDhaka = city && city.includes('ঢাকা');
        const deliveryDhaka = storeSettings?.deliveryDhaka ?? 70;
        const deliveryOutside = storeSettings?.deliveryOutside ?? 130;
        const threshold = storeSettings?.freeShippingThreshold ?? 2000;
        const deliveryFee = subtotal >= threshold ? 0 : isDhaka ? deliveryDhaka : deliveryOutside;
        let discount = 0;
        if (couponCode) {
            const coupon = await db.coupons.getByCode(couponCode);
            if (coupon && subtotal >= coupon.minOrderAmount) {
                discount = Math.round((subtotal * coupon.discountPercent) / 100);
            }
        }
        const total = subtotal + deliveryFee - discount;
        const newOrder = {
            orderId: `GB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            customerName,
            phone,
            email: email || '',
            address,
            city: city || (isDhaka ? 'ঢাকা মেট্রো' : 'ঢাকার বাইরে'),
            deliveryMethod: deliveryMethod || 'regular',
            paymentMethod: paymentMethod || 'cod',
            items: orderItems,
            subtotal,
            deliveryFee,
            discount,
            total,
            status: 'Pending',
            orderDate: new Date().toLocaleDateString('bn-BD', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }),
            notes: notes || undefined,
        };
        const saved = await db.orders.create(newOrder);
        res.status(201).json({
            success: true,
            message: 'Order created successfully!',
            data: saved || newOrder,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create order', error });
    }
};
// PATCH /api/orders/:orderId/status (Admin)
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const updated = await db.orders.updateStatus(orderId, status);
        if (!updated) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        res.json({ success: true, message: 'Order status updated', data: updated });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update order status', error });
    }
};
// DELETE /api/orders/:orderId (Admin)
export const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        const deleted = await db.orders.delete(orderId);
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        res.json({ success: true, message: 'Order deleted successfully' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete order', error });
    }
};
